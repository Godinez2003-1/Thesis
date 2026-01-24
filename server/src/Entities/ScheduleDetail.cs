using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;

namespace src.Entities
{
    public class ScheduleDetail
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid ScheduleDetailId { get; set; }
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
        public Guid ScheduleId { get; set; }
        public Schedule Schedule { get; set; } = default!;
    }
}