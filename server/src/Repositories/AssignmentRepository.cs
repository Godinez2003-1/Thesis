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
            return await _context.Assignments.Where(a => a.StationId == stationId).ToListAsync();
        }
        public async Task AddAsync(Assignment entity, Guid stationId)
        {
            entity.StationId = stationId;
            await _context.Assignments.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public Task<bool> ExistsAsync(Guid assignmentId)
        {
            return _context.Assignments.AnyAsync(a => a.AssignmentId == assignmentId);
        }

        public async Task DeleteByIdAsync(Guid assignmentId)
        {
            var assignment = _context.Assignments.FirstOrDefault(a => a.AssignmentId == assignmentId);
            _context.Assignments.Remove(assignment!);
            await _context.SaveChangesAsync();
        }
    }
}