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
                .Where(s => s.Role == Role.Staff)
                .AsQueryable();

            // Optional email filter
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

        public async Task<Staff> GetByIdAsync(Guid id) => await _context.Staffs.FindAsync(id) ?? throw new KeyNotFoundException("Staff not found");

        public async Task AddAsync(Staff entity, List<Guid> stationIds)
        {
            var staff = await _context.Staffs.AddAsync(entity);
            await _context.SaveChangesAsync();

            var staffId = staff.Entity.StaffId;

            if (stationIds == null)
            {
                await _context.SaveChangesAsync();
                return;
            }

            await _context.StaffStations.AddRangeAsync(stationIds.Select(id => new StaffStation { StaffId = staffId, StationId = id }));
            await _context.SaveChangesAsync();
            await _emailService.SendEmailAsync(staff.Entity.Email, "Welcome to OptiSched!", "Username: " + staff.Entity.Username + "\nPassword: " + staff.Entity.Password);
        }

        public async Task UpdateAsync(Guid id, EditStaffDto dto, List<Guid>? stationIds)
        {
            var trackedEntity = await GetByIdAsync(id);
            _context.Entry(trackedEntity).CurrentValues.SetValues(dto);

            var staffStations = await _context.StaffStations.Where(ss => ss.StaffId == id).ToListAsync();
            _context.StaffStations.RemoveRange(staffStations);

            if (stationIds == null)
            {
                await _context.SaveChangesAsync();
                return;
            }
            await _context.StaffStations.AddRangeAsync(stationIds.Select(stationId => new StaffStation { StaffId = id, StationId = stationId }));
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var staff = await GetByIdAsync(id);

            _context.Staffs.Remove(staff);
            await _context.SaveChangesAsync();
        }


        public async Task<bool> ExistsAsync(Guid id)
        {
            return await _context.Staffs.AnyAsync(s => s.StaffId == id);
        }

        public async Task AddStaffToStationAsync(Guid staffId, List<Guid> stationIds)
        {
            var staffStations = stationIds.Select(id => new StaffStation { StaffId = staffId, StationId = id }).ToList();
            await _context.StaffStations.AddRangeAsync(staffStations);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<StationResponseDto>> GetStaffAssignedStationAsync(Guid staffId)
        {
            var stations = await _context.StaffStations.Include(ss => ss.Station)
                .Where(ss => ss.StaffId == staffId)
                .Select(ss => new StationResponseDto()
                {
                    StationId = ss.StationId,
                    StationName = ss.Station.StationName
                }).ToListAsync();
            return stations;
        }

        public async Task<int> GetUnAssignedCountAsync()
        {
            return await _context.Staffs.Where(s => s.Assigned == false && s.Role == Role.Staff).CountAsync();
        }

        public Task<Guid> GetStaffStationIdAsync(Guid staffId, Guid stationId)
        {
            return _context.StaffStations.Where(ss => ss.StaffId == staffId && ss.StationId == stationId).Select(ss => ss.StaffStationId).FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<StaffAllRestDaysDto>> GetStaffsRestDaysAsync()
        {
            return await _context.Staffs
                .Where(s => s.Role == Role.Staff)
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
                .Where(s => s.Role == Role.Staff && s.StaffId == staffId)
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
            var staff = await _context.Staffs.FindAsync(id) ?? throw new KeyNotFoundException("Staff not found");
            staff.Email = email.Email;
            await _context.SaveChangesAsync();
        }
    }
}