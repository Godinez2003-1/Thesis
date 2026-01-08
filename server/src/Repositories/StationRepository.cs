using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Humanizer;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Enums;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class StationRepository : BaseRepository, IStationRepository
    {
        public StationRepository(OptiSchedDbContext context) : base(context)
        {

        }

        public async Task<IEnumerable<Station>> GetAllAsync() => await _context.Stations.OrderByDescending(s => s.CreatedAt).ToListAsync();

        public async Task<Station> GetByIdAsync(Guid id) => await _context.Stations.FindAsync(id) ?? throw new KeyNotFoundException("Station not found");

        public async Task AddAsync(Station entity, List<CreateAssignmentDto> assignments)
        {
            var existStation = await _context.Stations.FirstOrDefaultAsync(s => s.StationName == entity.StationName);
            if (existStation != null) throw new ArgumentException("Station with this name already exists");

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var station = await _context.Stations.AddAsync(entity);
                await _context.SaveChangesAsync();

                var assignmentEntities = assignments.Select(a => new Assignment
                {
                    Position = a.Position,
                    SideDuty = a.SideDuty,
                    StationId = station.Entity.StationId
                }).ToList();

                await _context.Assignments.AddRangeAsync(assignmentEntities);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task UpdateAsync(Guid id, EditStationDto dto, List<EditAssignmentDto>? assignments)
        {
            var trackedEntity = await GetByIdAsync(id);
            if (trackedEntity.StationName != dto.StationName)
            {
                var station = await _context.Stations.FirstOrDefaultAsync(s => s.StationName == dto.StationName);
                if (station != null) throw new ArgumentException("Station with this name already exists");
            }

            _context.Entry(trackedEntity).CurrentValues.SetValues(dto);

            if (assignments != null)
            {
                _context.Assignments.RemoveRange(_context.Assignments.Where(a => a.StationId == id));
                await _context.SaveChangesAsync();

                var assignmentEntities = assignments?.Select(a => new Assignment
                {
                    Position = a.Position,
                    SideDuty = a.SideDuty,
                    StationId = trackedEntity.StationId
                }).ToList();

                await _context.Assignments.AddRangeAsync(assignmentEntities!);
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var station = await GetByIdAsync(id);

            _context.Stations.Remove(station);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(Guid id)
        {
            return await _context.Stations.AnyAsync(s => s.StationId == id);
        }

        // public async Task<(IEnumerable<StationAssignmentDto> assignedStations, int count)> GetAllWithAssignmentsAsync(int page, int pageSize, Guid stationId)
        // {
        //     var station = await _context.Stations.Include(s => s.Staffs)
        //         .ThenInclude(st => st.Assignment)
        //         .FirstOrDefaultAsync(s => s.StationId == stationId);

        //     if (station == null || (!station.Staffs.Any() && !station.Assignments.Any())) return (new List<StationAssignmentDto>(), 0);

        //     var assignedStation = station.Staffs
        //         .Where(s => s.AssignmentId != null)
        //         .Select(s => new StationAssignmentDto
        //         {
        //             StaffId = s.StaffId,
        //             FullName = string.Join(" ", new[] { s.FirstName, s.MiddleName, s.LastName }.Where(n => !string.IsNullOrEmpty(n))),
        //             AssignmentId = s.Assignment!.AssignmentId,
        //             Position = s.Assignment.Position,
        //             SideDuty = s.Assignment.SideDuty
        //         })
        //         .Skip((page - 1) * pageSize)
        //         .Take(pageSize)
        //         .ToList();
        //     return (assignedStation, assignedStation.Count);
        // }
    }
}