using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class addedassignedprop : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Staffs_Assignments_AssignmentId",
                table: "Staffs");

            migrationBuilder.DropIndex(
                name: "IX_Staffs_AssignmentId",
                table: "Staffs");

            migrationBuilder.DropColumn(
                name: "AssignmentId",
                table: "Staffs");

            migrationBuilder.AddColumn<bool>(
                name: "Assigned",
                table: "Staffs",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Assigned",
                table: "Staffs");

            migrationBuilder.AddColumn<Guid>(
                name: "AssignmentId",
                table: "Staffs",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Staffs_AssignmentId",
                table: "Staffs",
                column: "AssignmentId");

            migrationBuilder.AddForeignKey(
                name: "FK_Staffs_Assignments_AssignmentId",
                table: "Staffs",
                column: "AssignmentId",
                principalTable: "Assignments",
                principalColumn: "AssignmentId");
        }
    }
}
