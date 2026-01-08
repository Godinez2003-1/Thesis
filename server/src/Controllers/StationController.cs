using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Helpers.Interfaces;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StationController : ControllerBase
    {
        readonly IStationHelper _helper;
        public StationController(IStationHelper helper)
        {
            _helper = helper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAsync()
        {
            var results = await _helper.GetAllAsync();
            return Ok(ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdAsync(Guid id)
        {
            var result = await _helper.GetByIdAsync(id);
            return Ok(ApiResponseDto.Success("Fetch successfuly", result));
        }

        [HttpPost()]
        public async Task<IActionResult> AddAsync([FromBody] CreateStationWithAssignmentsDto dto)
        {
            await _helper.AddAsync(dto);
            return StatusCode(201, ApiResponseDto.Success("Added successfuly"));
        }

        [HttpPut]
        public async Task<IActionResult> UpdateAsync([FromQuery] Guid id, [FromBody] EditStationWithAssignmentsDto dto)
        {
            await _helper.UpdateAsync(id, dto);
            return StatusCode(201, ApiResponseDto.Success("Updated successfuly"));
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteAsync([FromQuery] Guid id)
        {
            await _helper.DeleteAsync(id);
            return StatusCode(204, ApiResponseDto.Success("Deleted successfuly"));
        }

        // [HttpGet("assign")]
        // public async Task<IActionResult> GetAllStationsAssignedAsync([FromQuery] Guid stationId, int page = 1, int pageSize = 10)
        // {
        //     var results = await _helper.GetAllWithAssignmentsAsync(page, pageSize, stationId);
        //     return Ok(ApiResponseDto.Success("Fetch successfuly", results));
        // }
    }
}