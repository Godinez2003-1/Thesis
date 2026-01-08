using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Utilities
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Staff, StaffResponseDto>().ReverseMap();
            CreateMap<CreateStaffDto, Staff>()
            .ForMember(dest => dest.Username, src => src.MapFrom(src => src.FirstName + src.LastName))
            .ForMember(dest => dest.Password, src => src.MapFrom(src => Guid.NewGuid().ToString("N").Substring(0, 15)));
            CreateMap<EditStaffDto, Staff>()
               .ForMember(dest => dest.StaffId, opt => opt.Ignore());
            CreateMap<Staff, StaffNameDto>()
                .ForMember(dest => dest.FullName, src => src.MapFrom(src => src.FirstName + " " + src.MiddleName + " " + src.LastName));

            CreateMap<Shift, ShiftResponseDto>().ReverseMap();
            CreateMap<CreateShiftDto, Shift>();

            CreateMap<Station, StationResponseDto>().ReverseMap();
            CreateMap<CreateStationDto, Station>();

            CreateMap<Assignment, AssignmentResponseDto>().ReverseMap();
            CreateMap<CreateAssignmentDto, Assignment>();
        }
    }
}