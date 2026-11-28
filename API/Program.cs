using API.Midddleware;
using Application.Actvities;
using Application.Actvities.Validators;
using Application.Core;
using Domain;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Authorization;
using Microsoft.EntityFrameworkCore;
using Persistance;
using Scalar.AspNetCore;

public partial class Program
{
    private static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // Add this line to register the default 'v1' document configuration
        builder.Services.AddOpenApi();

        // Add services to the container.

        builder.Services.AddControllers(options =>
        {
            var policy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build();
            options.Filters.Add(new AuthorizeFilter(policy));
        });

        builder.Services.AddDbContext<AppDbContext>(options =>
        {
            options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection"));
        });
        builder.Services.AddCors();
        builder.Services.AddMediatR(x =>
            {
                x.RegisterServicesFromAssemblyContaining<GetActivityList.Handler>();
                x.AddOpenBehavior(typeof(ValidationBehavior<,>));
            });
        builder.Services.AddAutoMapper(typeof(MappingProfiles).Assembly);
        builder.Services.AddValidatorsFromAssemblyContaining<CreateActivityValidator>();
        builder.Services.AddTransient<ExceptionMiddleware>();
        builder.Services.AddIdentityApiEndpoints<User>(options =>
        {
            options.User.RequireUniqueEmail = true;
        }).AddRoles<IdentityRole>().AddEntityFrameworkStores<AppDbContext>();

        var app = builder.Build();

        // Enable OpenAPI and Scalar UI in development mode
        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
            app.MapScalarApiReference(options => { options.WithTheme(ScalarTheme.Moon); });
        }

        app.UseRouting();

        app.UseMiddleware<ExceptionMiddleware>();

        app.UseCors(x =>
        {
            x.AllowAnyHeader().AllowAnyMethod().AllowCredentials().WithOrigins("https://localhost:5173");
        });

        app.UseAuthentication();
        app.UseAuthorization();

        // Configure the HTTP request pipeline.
        app.MapControllers();
        app.MapGroup("api").MapIdentityApi<User>(); //api/login

        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        try
        {
            var context = services.GetRequiredService<AppDbContext>();
            await context.Database.MigrateAsync();
            var userManager = services.GetRequiredService<UserManager<User>>();
            await DbIntializer.SeedData(context, userManager);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "An error occurred while seeding the database.");
        }
        app.Run();
    }
}
