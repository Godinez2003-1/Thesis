using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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

        public async Task<IEnumerable<Station>> GetAllAsync() 
            => await _context.Stations
                .Where(s => s.DeletedAt == null)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();

        public async Task<Station> GetByIdAsync(Guid id) 
        {
            var station = await _context.Stations.FirstOrDefaultAsync(s => s.StationId == id && s.DeletedAt == null);
            return station ?? throw new KeyNotFoundException("Station not found");
        }

        public async Task AddAsync(Station entity, List<CreateAssignmentDto> assignments)
        {
            var existStation = await _context.Stations.FirstOrDefaultAsync(s => s.StationName == entity.StationName && s.DeletedAt == null);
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
                var station = await _context.Stations.FirstOrDefaultAsync(s => s.StationName == dto.StationName && s.DeletedAt == null);
                if (station != null) throw new ArgumentException("Station with this name already exists");
            }

            _context.Entry(trackedEntity).CurrentValues.SetValues(dto);

            if (assignments != null)
            {
                var existingAssignments = await _context.Assignments
                    .Where(a => a.StationId == id && a.DeletedAt == null)
                    .ToListAsync();

                foreach (var oldAss in existingAssignments)
                {
                    bool isUsedInSchedule = await _context.ScheduleDetails.AnyAsync(sd => sd.TaskId == oldAss.AssignmentId);

                    if (!isUsedInSchedule)
                    {
                        _context.Assignments.Remove(oldAss);
                    }
                    else
                    {
                        oldAss.DeletedAt = DateTime.Now; 
                    }
                }

                var assignmentEntities = assignments.Select(a => new Assignment
                {
                    Position = a.Position,
                    SideDuty = a.SideDuty,
                    StationId = trackedEntity.StationId
                }).ToList();

                await _context.Assignments.AddRangeAsync(assignmentEntities);
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var station = await GetByIdAsync(id);
            var today = DateTime.Today;

            bool hasPastSchedules = await _context.ScheduleDetails.AnyAsync(sd => sd.StationId == id && sd.Schedule.Date < today);
            var staffStations = await _context.StaffStations.Where(ss => ss.StationId == id).ToListAsync();

            if (!hasPastSchedules)
            {
                _context.StaffStations.RemoveRange(staffStations);
                _context.Stations.Remove(station);
            }
            else
            {
                station.DeletedAt = DateTime.Now;
                foreach (var ss in staffStations) ss.Status = false;
            }

            var futureSchedules = await _context.ScheduleDetails
                .Where(sd => sd.StationId == id && sd.Schedule.Date >= today)
                .ToListAsync();

            foreach (var detail in futureSchedules)
            {
                detail.StationId = null;
            }

            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(Guid id)
        {
            return await _context.Stations.AnyAsync(s => s.StationId == id && s.DeletedAt == null);
        }
    }
}