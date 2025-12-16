using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos.Responses;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public abstract class BaseHelper<TEntity, TDto> : IBaseHelper<TEntity, TDto> where TEntity : class where TDto : class
    {
        protected readonly IMapper _mapper;
        readonly IBaseRepository<TEntity> _baseRepository;
        public BaseHelper(IMapper mapper, IBaseRepository<TEntity> repository)
        {
            _mapper = mapper;
            _baseRepository = repository;
        }

        public async Task DeleteAsync(Guid id)
        {
            await _baseRepository.DeleteAsync(id);
        }

        public async Task<PagedResultDto<TDto>> GetAllAsync(int page, int pageSize)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 10) pageSize = 10;

            var (entities, count) = await _baseRepository.GetAllAsync(page, pageSize);
            var items = _mapper.Map<IEnumerable<TDto>>(entities);

            return new PagedResultDto<TDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = count
            };
        }

        public async Task<TDto> GetByIdAsync(Guid id)
        {
            var entity = await _baseRepository.GetByIdAsync(id);
            var mapped = _mapper.Map<TDto>(entity);
            return mapped;
        }


    }
}