using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Helpers.Interfaces
{
    public interface IStationHelper
    {
        Task<IEnumerable<StationResponseDto>> GetAllAsync();
        Task<StationResponseDto> GetByIdAsync(Guid id);
        Task AddAsync(CreateStationWithAssignmentsDto dto);
        Task UpdateAsync(Guid id, EditStationWithAssignmentsDto dto);
        Task DeleteAsync(Guid id);
        // Task<PagedResultDto<StationAssignmentDto>> GetAllWithAssignmentsAsync(int page, int pageSize, Guid stationId);
    }
}