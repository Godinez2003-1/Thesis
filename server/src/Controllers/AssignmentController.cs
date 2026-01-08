using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Helpers.Interfaces;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AssignmentController : ControllerBase
    {
        readonly IAssignmentHelper _assignmentHelper;
        public AssignmentController(IAssignmentHelper assignmentHelper)
        {
            _assignmentHelper = assignmentHelper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllByStationIdAsync([FromQuery] Guid stationId)
        {
            var results = await _assignmentHelper.GetAllByStationIdAsync(stationId);
            return Ok(ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpPost]
        public async Task<IActionResult> AddAsync([FromQuery] Guid stationId, [FromBody] CreateAssignmentDto dto)
        {
            await _assignmentHelper.AddAsync(dto, stationId);
            return StatusCode(201, ApiResponseDto.Success("Added successfuly"));
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteAsync([FromQuery] Guid assignmentId)
        {
            await _assignmentHelper.DeleteByIdAsync(assignmentId);
            return StatusCode(204, ApiResponseDto.Success("Deleted successfuly"));
        }
    }
}