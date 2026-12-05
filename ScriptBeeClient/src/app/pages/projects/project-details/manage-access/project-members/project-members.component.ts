import { Component, computed, effect, inject, input, signal } from "@angular/core";
import { ProjectService } from "../../../../../services/projects/project.service";
import { ProjectMember, RoleInfo, UserInfo } from "../../../../../types/project";
import { rxResource, toSignal } from "@angular/core/rxjs-interop";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatTableModule } from "@angular/material/table";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatCardModule } from "@angular/material/card";
import { MatDividerModule } from "@angular/material/divider";
import { MatSnackBar } from "@angular/material/snack-bar";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatTooltipModule } from "@angular/material/tooltip";
import { LoadingProgressBarComponent } from "../../../../../components/loading-progress-bar/loading-progress-bar.component";
import { ErrorStateComponent } from "../../../../../components/error-state/error-state.component";

type MemberType = "user" | "group";

@Component({
  selector: "app-project-members",
  templateUrl: "./project-members.component.html",
  styleUrl: "./project-members.component.scss",
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatCardModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    LoadingProgressBarComponent,
    ErrorStateComponent,
  ],
})
export class ProjectMembersComponent {
  readonly displayedColumns = ["memberId", "memberType", "role", "actions"];

  projectId = input.required<string>();

  private projectService = inject(ProjectService);
  private snackbar = inject(MatSnackBar);

  membersResource = rxResource({
    params: () => this.projectId(),
    stream: ({ params: id }) => this.projectService.getProjectMembers(id),
  });

  usersResource = rxResource({
    stream: () => this.projectService.getAllUsers(),
  });

  rolesResource = rxResource({
    stream: () => this.projectService.getRoles(),
  });

  memberTypeControl = new FormControl<MemberType>("user", { nonNullable: true });

  addMemberForm = new FormGroup({
    memberType: this.memberTypeControl,
    memberId: new FormControl<string>("", { nonNullable: true, validators: [Validators.required] }),
    role: new FormControl<RoleInfo | null>(null, { validators: [Validators.required] }),
  });

  memberType = toSignal(this.addMemberForm.controls.memberType.valueChanges, {
    initialValue: "user" as MemberType,
  });

  isUserType = computed(() => this.memberType() === "user");
  filteredUsers = computed<UserInfo[]>(() => this.usersResource.value() ?? []);

  isSaving = signal(false);
  removingMemberId = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.rolesResource.isLoading()) {
        this.addMemberForm.controls.role.disable();
      } else {
        this.addMemberForm.controls.role.enable();
      }
    });
  }

  onUserSelected(user: UserInfo) {
    this.addMemberForm.patchValue({ memberId: user.id });
  }

  compareRoles(a: RoleInfo | null, b: RoleInfo | null): boolean {
    return a?.id === b?.id;
  }

  onAddMember() {
    if (this.addMemberForm.invalid) {
      return;
    }

    const { memberId, memberType, role } = this.addMemberForm.getRawValue();
    this.isSaving.set(true);

    this.projectService
      .updateProjectMember(this.projectId(), memberId, role!.id, memberType)
      .subscribe({
        next: () => {
          this.membersResource.reload();
          this.addMemberForm.reset({ memberType: "user", memberId: "", role: null });
          this.snackbar.open("Member access updated.", "Dismiss", { duration: 3000 });
        },
        error: () => {
          this.snackbar.open("Failed to update member access.", "Dismiss", { duration: 4000 });
        },
        complete: () => {
          this.isSaving.set(false);
        },
      });
  }

  onRemoveMember(member: ProjectMember) {
    this.removingMemberId.set(member.memberId);

    this.projectService
      .removeProjectMember(this.projectId(), member.memberId, member.memberType)
      .subscribe({
        next: () => {
          this.membersResource.reload();
          this.snackbar.open("Member removed.", "Dismiss", { duration: 3000 });
        },
        error: () => {
          this.snackbar.open("Failed to remove member.", "Dismiss", { duration: 4000 });
        },
        complete: () => {
          this.removingMemberId.set(null);
        },
      });
  }
}
