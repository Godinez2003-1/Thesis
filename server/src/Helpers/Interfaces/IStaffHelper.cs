using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Helpers.Interfaces
{
    public interface IStaffHelper
    {
        Task<PagedResultDto<StaffResponseDto>> GetAllAsync(int page, int pageSize);
        Task<StaffResponseDto> GetByIdAsync(Guid id);
        Task AddAsync(CreateStaffWithStationDto dto);
        Task UpdateAsync(Guid id, EditStaffWithStationDto dto);
        Task DeleteAsync(Guid id);
        Task AddStaffToStationAsync(Guid staffId, List<Guid> stationIds);
        // Task<IEnumerable<StaffNameDto>> GetAllUnassignedStaffAsync();
        // Task AssignStaffToStationAsync(Guid staffId, Guid stationId);
        // Task<IEnumerable<StaffNameDto>> GetAllByStationIdAsync(Guid stationId);
        // Task AssignStaffToAssignmentAsync(Guid staffId, Guid assignmentId);
        Task<IEnumerable<StationResponseDto>> GetStaffAssignedStationAsync(Guid staffId);
        Task<int> GetUnAssignedCountAsync();
        Task<Guid> GetStaffStationIdAsync(Guid staffId, Guid stationId);
        Task<IEnumerable<StaffRestDayDto>> GetStaffRestDaysAsync();

    }
}