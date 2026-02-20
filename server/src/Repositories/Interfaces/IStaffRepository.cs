using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Repositories.Interfaces
{
    public interface IStaffRepository
    {
        Task<(IEnumerable<Staff> entities, int count)> GetPaginatedStaffsAsync(string? email, int page, int pageSize);
        Task<Staff> GetByIdAsync(Guid id);
        Task AddAsync(Staff entity, List<Guid> stationIds);
        Task UpdateAsync(Guid id, EditStaffDto dto, List<Guid>? stationIds);
        Task DeleteAsync(Guid id);
        Task<IEnumerable<StationResponseDto>> GetStaffAssignedStationAsync(Guid staffId);
        Task AddStaffToStationAsync(Guid staffId, List<Guid> stationIds);
        Task<bool> ExistsAsync(Guid id);
        Task<int> GetUnAssignedCountAsync();
        Task<Guid> GetStaffStationIdAsync(Guid staffId, Guid stationId);
        Task<IEnumerable<StaffAllRestDaysDto>> GetStaffsRestDaysAsync();
        Task<StaffAllRestDaysDto?> GetStaffRestDaysAsync(Guid staffId);
        Task EditEmailByIdAsync(Guid id, EditEmailDto email);
    }
}