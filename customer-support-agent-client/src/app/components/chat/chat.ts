import { AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ChatMessage } from '../../models/chat-message';
import { Auth } from '../../services/auth';
import { Agent } from '../../services/agent';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TextToSpeech } from '../../services/text-to-speech';

@Component({
  selector: 'app-chat',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat  implements OnInit, AfterViewChecked, OnDestroy{
@ViewChild('scrollContainer') private scrollContainer!: ElementRef;
chatForm!: FormGroup;
messages: ChatMessage[] = [];
loading=false;
currentUser: string | null = null;
ttsEnabled: boolean = true; 
ttsSupported: boolean = false;
isSpeaking: boolean = false;

constructor(
  private formBuilder: FormBuilder,
  private authService: Auth,
  private agentService: Agent,
  private snackBar: MatSnackBar,
  private ttsService: TextToSpeech
) { }

ngOnInit(): void {
  this.chatForm = this.formBuilder.group({
    message: ['', Validators.required]
  });

  this.currentUser = this.authService.currentUserValue;

  this.ttsSupported = this.ttsService.isSupported();
  if (!this.ttsSupported) {
    this.snackBar.open(
      'Text-to-speech is not supported in your browser',
      'Close',
      { duration: 5000 }
    );
  }

  this.messages.push({
    role: 'assistant',
    content: 'Hello! I\'m your customer support agent. How can I help you today?',
    timestamp: new Date()
  });

  if (this.ttsEnabled && this.ttsSupported) {
    setTimeout(() => {
      this.ttsService.speak('Hello! I\'m your customer support agent. How can I help you today?');
    }, 500);
  }
}

get f() { return this.chatForm.controls; }

ngAfterViewChecked(): void {
  this.scrollToBottom();
}

 ngOnDestroy(): void {
   this.ttsService.cancel();
 }

 private scrollToBottom(): void {
   try {
     this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
   } catch (err) { }
 }


 onSubmit(): void {
  if (this.chatForm.invalid || this.loading) {
    return;
  }

  const userMessage = this.chatForm.value.message.trim();
  if (!userMessage) {
    return;
  }

  this.ttsService.cancel();

  this.messages.push({
    role: 'user',
    content: userMessage,
    timestamp: new Date()
  });

  this.chatForm.reset();
  this.loading = true;

  this.agentService.sendMessage(userMessage)
    .subscribe({
      next: (response) => {
        this.loading = false;
        const agentMessage = response.response;
        
        this.messages.push({
          role: 'assistant',
          content: agentMessage,
          timestamp: new Date(response.timestamp)
        });

        if (this.ttsEnabled && this.ttsSupported) {
          setTimeout(() => {
            this.ttsService.speak(agentMessage);
          }, 300);
        }
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open(
          error.error?.message || 'Failed to send message. Please try again.',
          'Close',
          { duration: 5000 }
        );
        
        const errorMsg = 'Sorry, I\'m having trouble connecting. Please try again.';
        this.messages.push({
          role: 'assistant',
          content: errorMsg,
          timestamp: new Date()
        });

        if (this.ttsEnabled && this.ttsSupported) {
          this.ttsService.speak(errorMsg);
        }
      }
    });
}

  logout(): void {
    this.authService.logout();
  }


  toggleTTS(): void {
  this.ttsEnabled = !this.ttsEnabled;
  
  if (!this.ttsEnabled) {
    this.ttsService.cancel();
  }

  this.snackBar.open(
    `Text-to-speech ${this.ttsEnabled ? 'enabled' : 'disabled'}`,
    'Close',
    { duration: 2000 }
  );
}

stopSpeaking(): void {
  this.ttsService.cancel();
}

}