using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class revisescheduledetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Assignments_AssignmentId",
                table: "ScheduleDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Shifts_ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_StaffStations_StaffStationId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_AssignmentId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_StaffStationId",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "AssignmentId",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.RenameColumn(
                name: "StaffStationId",
                table: "ScheduleDetails",
                newName: "StaffId");

            migrationBuilder.AddColumn<TimeSpan>(
                name: "BreakEnd",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<TimeSpan>(
                name: "BreakStart",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<string>(
                name: "FullName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Position",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShiftName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SideDuty",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "StationName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<TimeSpan>(
                name: "TimeIn",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<TimeSpan>(
                name: "TimeOut",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BreakEnd",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "BreakStart",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "FullName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "Position",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "ShiftName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "SideDuty",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "StationName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "TimeIn",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "TimeOut",
                table: "ScheduleDetails");

            migrationBuilder.RenameColumn(
                name: "StaffId",
                table: "ScheduleDetails",
                newName: "StaffStationId");

            migrationBuilder.AddColumn<Guid>(
                name: "AssignmentId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "ShiftId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_AssignmentId",
                table: "ScheduleDetails",
                column: "AssignmentId");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_ShiftId",
                table: "ScheduleDetails",
                column: "ShiftId");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_StaffStationId",
                table: "ScheduleDetails",
                column: "StaffStationId");

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Assignments_AssignmentId",
                table: "ScheduleDetails",
                column: "AssignmentId",
                principalTable: "Assignments",
                principalColumn: "AssignmentId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Shifts_ShiftId",
                table: "ScheduleDetails",
                column: "ShiftId",
                principalTable: "Shifts",
                principalColumn: "ShiftId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_StaffStations_StaffStationId",
                table: "ScheduleDetails",
                column: "StaffStationId",
                principalTable: "StaffStations",
                principalColumn: "StaffStationId",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
