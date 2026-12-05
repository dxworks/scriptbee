import { inject, Injectable } from "@angular/core";
import * as signalR from "@microsoft/signalr";
import { firstValueFrom, Subject } from "rxjs";
import { AuthService } from "../auth/AuthService";
import { ClientIdService } from "../common/client-id.service";
import {
  AnalysisStatusChangedEvent,
  ScriptCreateEvent,
  ScriptDeletedEvent,
  ScriptUpdatedEvent,
} from "../../types/live-updates";

@Injectable({
  providedIn: "root",
})
export class ProjectLiveUpdatesService {
  private hubConnection: signalR.HubConnection | null = null;
  private currentProjectId: string | null = null;
  private clientIdService = inject(ClientIdService);
  private authService = inject(AuthService);

  public readonly scriptCreated$ = new Subject<ScriptCreateEvent>();
  public readonly scriptUpdated$ = new Subject<ScriptUpdatedEvent>();
  public readonly scriptDeleted$ = new Subject<ScriptDeletedEvent>();
  public readonly analysisStatusChanged$ = new Subject<AnalysisStatusChangedEvent>();

  async connect(projectId: string) {
    if (
      this.currentProjectId === projectId &&
      this.hubConnection?.state === signalR.HubConnectionState.Connected
    ) {
      return;
    }

    if (this.hubConnection) {
      await this.disconnect();
    }

    this.currentProjectId = projectId;
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl("/api/projectLiveUpdates", {
        accessTokenFactory: async () => {
          const token = await firstValueFrom(this.authService.accessToken$);
          return token ?? "";
        },
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection.on("ScriptCreated", (event: ScriptCreateEvent) => {
      if (event.clientId !== this.clientIdService.clientId) {
        this.scriptCreated$.next(event);
      }
    });

    this.hubConnection.on("ScriptUpdated", (event: ScriptUpdatedEvent) => {
      if (event.clientId !== this.clientIdService.clientId) {
        this.scriptUpdated$.next(event);
      }
    });

    this.hubConnection.on("ScriptDeleted", (event: ScriptDeletedEvent) => {
      if (event.clientId !== this.clientIdService.clientId) {
        this.scriptDeleted$.next(event);
      }
    });

    this.hubConnection.on("AnalysisStatusChanged", (event: AnalysisStatusChangedEvent) => {
      this.analysisStatusChanged$.next(event);
    });

    try {
      await this.hubConnection.start();
      await Promise.all([
        this.joinChannel(projectId, "scripts"),
        this.joinChannel(projectId, "analyses"),
      ]);
    } catch (err) {
      console.error("Error while starting live updates connection: ", err);
    }
  }

  async disconnect() {
    if (this.hubConnection && this.currentProjectId) {
      try {
        await Promise.all([
          this.leaveChannel(this.currentProjectId, "scripts"),
          this.leaveChannel(this.currentProjectId, "analyses"),
        ]);
        await this.hubConnection.stop();
      } catch (err) {
        console.error("Error while stopping live updates connection: ", err);
      }
      this.hubConnection = null;
      this.currentProjectId = null;
    }
  }

  private async joinChannel(projectId: string, channelName: string) {
    if (this.hubConnection) {
      await this.hubConnection.invoke("JoinChannel", projectId, channelName);
    }
  }

  private async leaveChannel(projectId: string, channelName: string) {
    if (this.hubConnection) {
      await this.hubConnection.invoke("LeaveChannel", projectId, channelName);
    }
  }
}
