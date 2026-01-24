using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Enums;

namespace src.Entities
{
    [Index(nameof(Email), IsUnique = true)]
    public class Staff
    {
        [Key]
        public Guid StaffId { get; set; }

        [Required]
        [StringLength(50)]
        public string FirstName { get; set; } = string.Empty;

        [StringLength(50)]
        public string? MiddleName { get; set; }

        [Required]
        [StringLength(50)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public Status Status { get; set; } = Status.Available;
        [Required]
        public Role Role { get; set; } = Role.Staff;

        [Required]
        [StringLength(100)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Password { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public bool Assigned { get; set; } = false;
        public DateTime FirstRestDay { get; set; }
        public DateTime SecondRestDay { get; set; }
    }

}