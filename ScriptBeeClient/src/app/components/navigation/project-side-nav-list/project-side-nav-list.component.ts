import { Component, computed, inject, input } from "@angular/core";
import { SideNavListComponent } from "../side-nav-list/side-nav-list.component";
import { NavItem } from "../navItem";
import { GatewayPluginsService } from "../../../services/plugin/gateway-plugins.service";

@Component({
  selector: "app-project-side-nav-list",
  imports: [SideNavListComponent],
  templateUrl: "./project-side-nav-list.component.html",
  styleUrl: "./project-side-nav-list.component.scss",
})
export class ProjectSideNavListComponent {
  isCollapsed = input.required<boolean>();
  projectId = input.required<string>();

  linkPrefix = computed(() => `/projects/${this.projectId()}`);
  navItems = computed(() => [...defaultNavItems, ...this.pluginNavItems()]);

  private gatewayPluginsService = inject(GatewayPluginsService);

  private pluginNavItems = computed<NavItem[]>(() =>
    this.gatewayPluginsService.sidePanelOutlets().map((outlet) => ({
      link: outlet.path,
      name: outlet.label,
      icon: outlet.icon,
      permission: "plugin:view",
    })),
  );
}

const defaultNavItems: NavItem[] = [
  {
    link: "/model",
    name: "Model",
    icon: "model_training",
    children: [
      {
        link: "/upload",
        name: "Upload",
        icon: "upload",
        permission: "model:upload",
      },
      {
        link: "/load",
        name: "Load",
        icon: "autorenew",
        permission: "model:load",
      },
      {
        link: "/context",
        name: "Context",
        icon: "account_tree",
        permission: "model:clear",
      },
    ],
    permission: "model:view",
  },
  {
    link: "/analysis",
    name: "Analysis",
    icon: "query_stats",
    permission: "analysis:view",
  },
  {
    link: "/settings",
    name: "Settings",
    icon: "settings",
    permission: "project:edit",
  },
  {
    link: "/access",
    name: "Manage Access",
    icon: "manage_accounts",
    permission: "project:manage_access",
  },
  {
    link: "/plugins",
    name: "Plugins",
    icon: "extension",
    permission: "plugin:install",
  },
];
