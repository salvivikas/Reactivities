using Application.Actvities.DTOs;
using Application.Core;
using AutoMapper;
using Domain;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Persistance;

namespace Application.Actvities;

public class EditActivity : IRequest
{
    public class Command : IRequest<Result<Unit>>
    {
        public required EditActivityDto ActivityDto { get; set; }

        public class Handler(AppDbContext context, IMapper mapper) : IRequestHandler<Command, Result<Unit>>
        {
            public async Task<Result<Unit>> Handle(Command request, CancellationToken cancellationToken)
            {
                Activity? activity = await context.Activities.FirstOrDefaultAsync<Activity>(x => x.Id == request.ActivityDto.Id, cancellationToken);
                if (activity == null)
                {
                    return Result<Unit>.Failure($"Activity not found", 404);
                }
                mapper.Map(request.ActivityDto, activity);
                var resullt = await context.SaveChangesAsync(cancellationToken) > 0;
                if (!resullt)
                {
                    return Result<Unit>.Failure("Failed to update activity", 500);
                }
                return Result<Unit>.Success(Unit.Value);
            }
        }
    }
}

