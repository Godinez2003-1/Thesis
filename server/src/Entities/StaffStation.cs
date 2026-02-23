using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;

namespace src.Entities
{
    public class StaffStation
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid StaffStationId { get; set; }
        public Guid StaffId { get; set; }
        public Staff Staff { get; set; } = default!;
        public Guid StationId { get; set; }
        public Station Station { get; set; } = default!;
        public bool Status { get; set; } // true = active, false = inactive
    }
}