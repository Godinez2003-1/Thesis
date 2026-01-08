using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;

namespace src.Helpers.Interfaces
{
    public interface IAssignmentHelper
    {
        Task<IEnumerable<AssignmentResponseDto>> GetAllByStationIdAsync(Guid stationId);
        Task AddAsync(CreateAssignmentDto entity, Guid stationId);
        Task DeleteByIdAsync(Guid assignmentId);
    }
}