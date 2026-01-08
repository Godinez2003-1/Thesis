using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Entities;

namespace src.Repositories.Interfaces
{
    public interface IStationRepository
    {
        Task<IEnumerable<Station>> GetAllAsync();
        Task<Station> GetByIdAsync(Guid id);
        Task DeleteAsync(Guid id);
        Task AddAsync(Station entity, List<CreateAssignmentDto> assignments);
        Task UpdateAsync(Guid id, EditStationDto station, List<EditAssignmentDto>? assignmentDtos);
        Task<bool> ExistsAsync(Guid id);
        // Task<(IEnumerable<StationAssignmentDto> assignedStations, int count)> GetAllWithAssignmentsAsync(int page, int pageSize, Guid stationId);
    }
}