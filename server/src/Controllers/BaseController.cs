using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos.Responses;
using src.Helpers.Interfaces;

namespace src.Controllers
{
    [ApiController]
    public abstract class BaseController<TEntity, TDto> : ControllerBase where TEntity : class where TDto : class
    {
        readonly IBaseHelper<TEntity, TDto> _helper;
        public BaseController(IBaseHelper<TEntity, TDto> helper)
        {
            _helper = helper;
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            await _helper.DeleteAsync(id);
            return StatusCode(204, ApiResponseDto.Success("Deleted successfuly"));
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAsync(int page = 1, int pageSize = 10)
        {
            var results = await _helper.GetAllAsync(page, pageSize);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdAsync(Guid id)
        {
            var result = await _helper.GetByIdAsync(id);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", result));
        }


    }
}