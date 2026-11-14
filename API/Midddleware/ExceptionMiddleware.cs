using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Application.Core;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Build.Framework;

namespace API.Midddleware;

public class ExceptionMiddleware(ILogger<ExceptionMiddleware> logger, IHostEnvironment env) : IMiddleware
{
    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        try
        {
            await next(context);
        }
        catch (ValidationException ex)
        {
            await HandleValidationException(context, ex);
        }
        catch (Exception ex)
        {
            await HandleExceptions(context, ex);
        }
    }

    private async Task HandleExceptions(HttpContext context, Exception ex)
    {
        logger.LogError(ex, "An error occurred while processing the request.");
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = 500;

        var response = env.IsDevelopment() ?
                    new AppException(context.Response.StatusCode, ex.Message, ex.StackTrace) :
                    new AppException(context.Response.StatusCode, ex.Message, null);

        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        var json = JsonSerializer.Serialize(response, options);
        await context.Response.WriteAsync(json);
    }

    private static async Task HandleValidationException(HttpContext context, ValidationException ex)
    {
        var errors = new Dictionary<string, string[]>();
        if (ex.Errors != null)
        {
            foreach (var error in ex.Errors)
            {
                if (errors.TryGetValue(error.PropertyName, out var existingErrors))
                {
                    errors[error.PropertyName] = [.. existingErrors, error.ErrorMessage];
                }
                else
                {
                    errors[error.PropertyName] = [error.ErrorMessage];
                }
            }
        }
        context.Response.StatusCode = 400;
        var validationProblemDetails = new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Validation Error",
            Type = "https://tools.ietf.org/html/rfc7231#section-6.5.1",
            Detail = "One or more validation errors occurred.",
            Instance = context.Request.Path,
        };
        await context.Response.WriteAsJsonAsync(validationProblemDetails);
    }
}
