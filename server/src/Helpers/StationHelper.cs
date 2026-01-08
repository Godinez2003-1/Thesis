using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Mvc.RazorPages;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class StationHelper : BaseHelper, IStationHelper
    {
        readonly IStationRepository _repository;
        public StationHelper(IStationRepository repository, IMapper mapper) : base(mapper)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<StationResponseDto>> GetAllAsync()
        {
            var stations = await _repository.GetAllAsync();
            return _mapper.Map<IEnumerable<StationResponseDto>>(stations);
        }

        public async Task<StationResponseDto> GetByIdAsync(Guid id)
        {
            var station = await _repository.GetByIdAsync(id);
            return _mapper.Map<StationResponseDto>(station);
        }

        public async Task AddAsync(CreateStationWithAssignmentsDto dto)
        {
            var station = new Station()
            {
                StationName = dto.StationName,
            };

            var assignments = dto.Assignments.Select(a => new CreateAssignmentDto()
            {
                Position = a.Position,
                SideDuty = a.SideDuty
            }).ToList();

            await _repository.AddAsync(station, assignments);
        }

        public async Task UpdateAsync(Guid id, EditStationWithAssignmentsDto dto)
        {
            if (!await _repository.ExistsAsync(id)) throw new KeyNotFoundException("Station not found");
            var station = new EditStationDto()
            {
                StationName = dto.StationName,
            };

            var assignments = dto.Assignments?.Select(a => new EditAssignmentDto()
            {
                Position = a.Position,
                SideDuty = a.SideDuty
            }).ToList();
            await _repository.UpdateAsync(id, station, assignments);
        }

        public async Task DeleteAsync(Guid id)
        {
            if (!await _repository.ExistsAsync(id)) throw new KeyNotFoundException("Station not found");
            await _repository.DeleteAsync(id);
        }

        // public async Task<PagedResultDto<StationAssignmentDto>> GetAllWithAssignmentsAsync(int page, int pageSize, Guid stationId)
        // {
        //     if (!await _repository.ExistsAsync(stationId)) throw new KeyNotFoundException("Station not found");

        //     if (page <= 0) page = 1;
        //     if (pageSize <= 10) pageSize = 10;

        //     var (assignedStations, count) = await _repository.GetAllWithAssignmentsAsync(page, pageSize, stationId);

        //     return new PagedResultDto<StationAssignmentDto>
        //     {
        //         Items = assignedStations,
        //         Page = page,
        //         PageSize = pageSize,
        //         TotalCount = count
        //     };
        // }
    }
}