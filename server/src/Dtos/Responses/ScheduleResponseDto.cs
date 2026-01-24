using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class ScheduleResponseDto
    {
        public Guid ScheduleId { get; set; }
        public Guid StaffId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string ShiftName { get; set; } = string.Empty;
        public TimeOnly TimeIn { get; set; }
        public TimeOnly TimeOut { get; set; }
        public TimeOnly BreakStart { get; set; }
        public TimeOnly BreakEnd { get; set; }
        public string StationName { get; set; } = string.Empty;
        public string Position { get; set; } = string.Empty;
        public string SideDuty { get; set; } = string.Empty;
        public DateTime Date { get; set; }
    }
}