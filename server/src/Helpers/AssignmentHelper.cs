using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class AssignmentHelper : BaseHelper, IAssignmentHelper
    {
        readonly IAssignmentRepository _assignmentRepository;
        readonly IStationRepository _stationRepository;
        public AssignmentHelper(IAssignmentRepository assignmentRepository, IStationRepository stationRepository, IMapper mapper) : base(mapper)
        {
            _assignmentRepository = assignmentRepository;
            _stationRepository = stationRepository;

        }
        public async Task AddAsync(CreateAssignmentDto dto, Guid stationId)
        {
            if (!await _stationRepository.ExistsAsync(stationId)) throw new KeyNotFoundException("Station not found");

            var mapped = _mapper.Map<Assignment>(dto);
            await _assignmentRepository.AddAsync(mapped, stationId);
        }

        public async Task DeleteByIdAsync(Guid assignmentId)
        {
            if (!await _assignmentRepository.ExistsAsync(assignmentId)) throw new KeyNotFoundException("Assignment not found");
            await _assignmentRepository.DeleteByIdAsync(assignmentId);
        }

        public async Task<IEnumerable<AssignmentResponseDto>> GetAllByStationIdAsync(Guid stationId)
        {
            if (!await _stationRepository.ExistsAsync(stationId)) throw new KeyNotFoundException("Station not found");

            var assignments = await _assignmentRepository.GetAllByStationIdAsync(stationId);
            return _mapper.Map<IEnumerable<AssignmentResponseDto>>(assignments);
        }
    }
}