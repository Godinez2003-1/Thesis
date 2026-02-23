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
using src.Services.Interfaces;

namespace src.Repositories
{
    public class StaffRepository : BaseRepository, IStaffRepository
    {
        readonly IEmailService _emailService;
        public StaffRepository(OptiSchedDbContext context, IEmailService emailService) : base(context)
        {
            _emailService = emailService;
        }

        public async Task<(IEnumerable<Staff> entities, int count)> GetPaginatedStaffsAsync(string? email, int page, int pageSize)
        {
            var query = _context.Staffs
                .Where(s => s.Role == Role.Staff && s.DeletedAt == null)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(email))
            {
                query = query.Where(s => s.Email.Contains(email));
            }

            var count = await query.CountAsync();

            var staffs = await query
                .OrderByDescending(s => s.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (staffs, count);
        }

        public async Task<Staff> GetByIdAsync(Guid id) 
        {
            var staff = await _context.Staffs.FirstOrDefaultAsync(s => s.StaffId == id && s.DeletedAt == null);
            return staff ?? throw new KeyNotFoundException("Staff not found");
        }

        public async Task AddAsync(Staff entity, List<Guid> stationIds)
        {
            var staff = await _context.Staffs.AddAsync(entity);
            await _context.SaveChangesAsync();

            var staffId = staff.Entity.StaffId;

            if (stationIds == null || !stationIds.Any())
            {
                return;
            }

            await _context.StaffStations.AddRangeAsync(stationIds.Distinct().Select(id => new StaffStation { StaffId = staffId, StationId = id, Status = true }));
            await _context.SaveChangesAsync();

            await _emailService.SendEmailAsync(staff.Entity.Email, "Welcome to OptiSched!", "Username: " + staff.Entity.Username + "\nPassword: " + staff.Entity.Password);
        }

        public async Task UpdateAsync(Guid id, EditStaffDto dto, List<Guid>? stationIds)
        {
            var trackedEntity = await GetByIdAsync(id);
            _context.Entry(trackedEntity).CurrentValues.SetValues(dto);

            var existingStaffStations = await _context.StaffStations.Where(ss => ss.StaffId == id).ToListAsync();

            if (stationIds == null || !stationIds.Any())
            {
                foreach (var ss in existingStaffStations)
                {
                    ss.Status = false;
                }
            }
            else
            {
                var uniqueStationIds = stationIds.Distinct().ToList();

                foreach (var ss in existingStaffStations)
                {
                    ss.Status = uniqueStationIds.Contains(ss.StationId);
                }

                var existingStationIds = existingStaffStations.Select(ss => ss.StationId).ToList();
                var newStationIds = stationIds.Except(existingStationIds).ToList();

                if (newStationIds.Any())
                {
                    var newStaffStations = newStationIds.Select(stationId => new StaffStation 
                    { 
                        StaffId = id, 
                        StationId = stationId, 
                        Status = true 
                    });
                    await _context.StaffStations.AddRangeAsync(newStaffStations);
                }
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var staff = await GetByIdAsync(id);
            var today = DateTime.Today;

            staff.DeletedAt = DateTime.Now;

            var staffStations = await _context.StaffStations.Where(ss => ss.StaffId == id).ToListAsync();
            foreach (var ss in staffStations)
            {
                ss.Status = false;
            }

            var futureSchedules = await _context.ScheduleDetails
                .Where(sd => sd.StaffId == id && sd.Schedule.Date >= today)
                .ToListAsync();

            foreach (var detail in futureSchedules)
            {
                detail.StaffId = null;
            }

            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(Guid id)
        {
            return await _context.Staffs.AnyAsync(s => s.StaffId == id && s.DeletedAt == null);
        }

        public async Task AddStaffToStationAsync(Guid staffId, List<Guid> stationIds)
        {
            foreach (var stationId in stationIds.Distinct())
            {
                var existing = await _context.StaffStations.FirstOrDefaultAsync(ss => ss.StaffId == staffId && ss.StationId == stationId);
                if (existing != null)
                {
                    existing.Status = true; 
                }
                else
                {
                    await _context.StaffStations.AddAsync(new StaffStation { StaffId = staffId, StationId = stationId, Status = true });
                }
            }
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<StationResponseDto>> GetStaffAssignedStationAsync(Guid staffId)
        {
            return await _context.StaffStations.Include(ss => ss.Station)
                .Where(ss => ss.StaffId == staffId && ss.Status == true) 
                .Select(ss => new StationResponseDto()
                {
                    StationId = ss.StationId,
                    StationName = ss.Station.StationName
                }).ToListAsync();
        }

        public async Task<int> GetUnAssignedCountAsync()
        {
            return await _context.Staffs.Where(s => s.Assigned == false && s.Role == Role.Staff && s.DeletedAt == null).CountAsync();
        }

        public Task<Guid> GetStaffStationIdAsync(Guid staffId, Guid stationId)
        {
            return _context.StaffStations
                .Where(ss => ss.StaffId == staffId && ss.StationId == stationId && ss.Status == true)
                .Select(ss => ss.StaffStationId)
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<StaffAllRestDaysDto>> GetStaffsRestDaysAsync()
        {
            return await _context.Staffs
                .Where(s => s.Role == Role.Staff && s.DeletedAt == null)
                .Select(s => new StaffAllRestDaysDto
                {
                    Id = s.StaffId,
                    FullName = s.FirstName + " " + s.MiddleName + " " + s.LastName,
                    RestDays = _context.RestDays
                        .Where(r => r.StaffId == s.StaffId)
                        .OrderBy(r => r.RestDayDate)
                        .Select(r => r.RestDayDate)
                        .ToList()
                })
                .ToListAsync();
        }

        public async Task<StaffAllRestDaysDto?> GetStaffRestDaysAsync(Guid staffId)
        {
            return await _context.Staffs
                .Where(s => s.Role == Role.Staff && s.StaffId == staffId && s.DeletedAt == null)
                .Select(s => new StaffAllRestDaysDto()
                {
                    Id = s.StaffId,
                    FullName = s.FirstName + " " + s.MiddleName + " " + s.LastName,
                    RestDays = _context.RestDays
                        .Where(r => r.StaffId == s.StaffId)
                        .OrderBy(r => r.RestDayDate)
                        .Select(r => r.RestDayDate)
                        .ToList()
                })
                .FirstOrDefaultAsync();
        }

        public async Task EditEmailByIdAsync(Guid id, EditEmailDto email)
        {
            var staff = await GetByIdAsync(id);
            staff.Email = email.Email;
            await _context.SaveChangesAsync();
        }
    }
}