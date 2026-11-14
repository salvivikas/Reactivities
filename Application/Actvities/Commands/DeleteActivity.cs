using Application.Core;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistance;

namespace Application.Actvities;

public class DeleteActivity
{
    public class Command : IRequest<Result<Unit>>
    {
        public required string Id { get; init; }
    }

    public class Handler(AppDbContext context) : IRequestHandler<Command, Result<Unit>>
    {
        public async Task<Result<Unit>> Handle(Command request, CancellationToken cancellationToken)
        {
            Activity? activity = await context.Activities.FirstOrDefaultAsync<Activity>(x => x.Id == request.Id, cancellationToken);
            if (activity == null)
            {
                return Result<Unit>.Failure($"Activity not found", 404);
            }
            context.Activities.Remove(activity);
            var resullt = await context.SaveChangesAsync(cancellationToken) > 0;
            if(!resullt)
            {
                return Result<Unit>.Failure("Failed to delete activity", 500);
            }
            return Result<Unit>.Success(Unit.Value);
        }
    }
}
