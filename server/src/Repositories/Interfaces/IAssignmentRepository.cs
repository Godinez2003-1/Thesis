using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Repositories.Interfaces
{
    public interface IAssignmentRepository
    {
        Task<IEnumerable<Assignment>> GetAllByStationIdAsync(Guid stationId);
        Task AddAsync(Assignment entity, Guid stationId);
        Task<bool> ExistsAsync(Guid assignmentId);
        Task DeleteByIdAsync(Guid assignmentId);
    }
}