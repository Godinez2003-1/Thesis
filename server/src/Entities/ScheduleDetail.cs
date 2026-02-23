using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;

namespace src.Entities
{
    public class ScheduleDetail
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid ScheduleDetailId { get; set; }

        public Guid? StaffId { get; set; }
        public Staff? Staff { get; set; } = default!;

        public Guid? ShiftId { get; set; }
        public Shift? Shift { get; set; } = default!;

        public Guid? StationId { get; set; }
        public Station? Station { get; set; } = default!;

        public Guid? TaskId { get; set; }
        public Assignment? Task { get; set; } = default!;
        
        public Guid ScheduleId { get; set; }
        public Schedule Schedule { get; set; } = default!;
    }
}