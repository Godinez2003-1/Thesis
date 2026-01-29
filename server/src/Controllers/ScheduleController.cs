using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Repositories.Interfaces;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ScheduleController : ControllerBase
    {
        readonly IScheduleHelper _helper;
        public ScheduleController(IScheduleHelper helper)
        {
            _helper = helper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAsync()
        {
            var results = await _helper.GetSchedulesAsync();
            return Ok(ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("{date}")]
        public async Task<IActionResult> GetByIdAsync(DateTime date)
        {
            var result = await _helper.GetschedulesByDateAsync(date);
            return Ok(ApiResponseDto.Success("Fetch successfuly", result));
        }

        [HttpPut]
        public async Task<IActionResult> UpdateAsync([FromQuery] Guid id, [FromBody] EditScheduleDto dto)
        {
            await _helper.EditScheduleByIdAsync(id, dto);
            return StatusCode(200, ApiResponseDto.Success("Updated successfuly"));
        }

        [HttpPost("assign")]
        public async Task<IActionResult> Assign()
        {
            await _helper.AutoAssignedSchedulesAsync();
            return StatusCode(201, ApiResponseDto.Success("Assigned successfuly"));
        }

        [HttpGet("StationSchedule/{date}")]
        public async Task<IActionResult> StationSchedule(DateTime date, Guid staffId)
        {
            var results = await _helper.GetSchedulesByStationAsync(staffId, date);
            return Ok(ApiResponseDto.Success("Fetch successfully", results));
        }
    }
}