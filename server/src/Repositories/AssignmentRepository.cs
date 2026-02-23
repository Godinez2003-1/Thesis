using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class AssignmentRepository : BaseRepository, IAssignmentRepository
    {
        public AssignmentRepository(OptiSchedDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Assignment>> GetAllByStationIdAsync(Guid stationId)
        {
            return await _context.Assignments
                .Where(a => a.StationId == stationId && a.DeletedAt == null)
                .ToListAsync();
        }

        public async Task AddAsync(Assignment entity, Guid stationId)
        {
            entity.StationId = stationId;
            await _context.Assignments.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(Guid assignmentId)
        {
            return await _context.Assignments.AnyAsync(a => a.AssignmentId == assignmentId && a.DeletedAt == null);
        }

        public async Task DeleteByIdAsync(Guid assignmentId)
        {
            var assignment = await _context.Assignments.FindAsync(assignmentId);
            
            if (assignment == null) return;

            bool isUsedInSchedule = await _context.ScheduleDetails.AnyAsync(sd => sd.TaskId == assignmentId);

            if (!isUsedInSchedule)
            {
                _context.Assignments.Remove(assignment);
            }
            else
            {
                assignment.DeletedAt = DateTime.Now;
            }

            await _context.SaveChangesAsync();
        }
    }
}