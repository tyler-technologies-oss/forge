import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { action } from 'storybook/actions';
import { createToolRenderer } from '@tylertech/forge-ai/ai-tool-call';
import type { FieldChangesArgs, FieldChangesResult, FieldChangesToolApplyEventData, FieldChangesToolElement } from '@tylertech/forge-ai/tools';
import type { AssistantResponse, MessageItem, ToolCall, ToolDefinition } from '@tylertech/forge-ai/types';

import '@tylertech/forge/card';
import '@tylertech/forge-ai/ai-chat-header';
import '@tylertech/forge-ai/ai-chat-interface';
import '@tylertech/forge-ai/ai-message-thread';
import '@tylertech/forge-ai/ai-prompt';
import '@tylertech/forge-ai/tools';
import { fieldChanges } from '../ai-field-changes/field-changes-data';

const component = 'forge-ai-tool-field-changes';

// Stands in for the host applying the accepted changes before settling the tool call.
const APPLY_DELAY = 600;

const storyStyles = html`<style>
  .story-container {
    max-inline-size: 520px;
  }

  .chat-card {
    block-size: 680px;
    max-inline-size: 440px;
  }
</style>`;

const logApply = action('forge-ai-tool-field-changes-apply');

type FieldChangesToolCall = ToolCall<FieldChangesArgs, FieldChangesResult>;

function createToolCall(): FieldChangesToolCall {
  return {
    id: 'tool-call-1',
    messageId: 'message-1',
    name: 'proposeFieldChanges',
    args: { changes: fieldChanges },
    status: 'executing',
    type: 'client',
    startTimestamp: 1000
  };
}

// Completes the call with the person's choice, the way a host's handler resolves once it has applied the changes.
function settle(evt: CustomEvent<FieldChangesToolApplyEventData>): void {
  const { toolCallId, accepted, rejected } = evt.detail;
  logApply({ toolCallId, accepted: accepted.map(change => change.id), rejected: rejected.map(change => change.id) });
  const element = evt.composedPath().find((node): node is FieldChangesToolElement => node instanceof HTMLElement && node.localName === component);
  if (!element) {
    return;
  }

  setTimeout(() => {
    element.toolCall = {
      ...element.toolCall,
      status: 'complete',
      endTimestamp: element.toolCall.startTimestamp! + APPLY_DELAY,
      result: { accepted: accepted.map(change => change.id), rejected: rejected.map(change => change.id) }
    };
  }, APPLY_DELAY);
}

const tools = new Map<string, ToolDefinition>([
  [
    'proposeFieldChanges',
    {
      name: 'proposeFieldChanges',
      displayName: 'Propose field changes',
      renderOnStart: true,
      renderer: createToolRenderer({ elementTag: component })
    }
  ]
]);

const response: AssistantResponse = {
  id: 'response-1',
  status: 'complete',
  timestamp: 1700000000000,
  children: [
    {
      type: 'text',
      messageId: 'message-1',
      status: 'complete',
      content:
        'From the letter, I found updates for 10 fields across the **Applicant**, **Mailing address**, **Employment** and **Review** sections. Review them and choose which to apply.'
    },
    { type: 'toolCall', data: createToolCall() }
  ]
};

// The thread lays out and pads the conversation inside the chat interface, as it would in a real chat.
const messageItems: MessageItem[] = [
  {
    type: 'message',
    data: {
      id: 'message-0',
      role: 'user',
      content: 'Update this application with the new address and employer from the attached letter.',
      timestamp: 1699999990000,
      status: 'complete'
    }
  },
  { type: 'assistant', data: response }
];

const meta = {
  title: 'Components/Tools & Reasoning/Tool Field Changes',
  component,
  render: () => html`
    ${storyStyles}
    <div class="story-container">
      <forge-ai-tool-field-changes .toolCall=${createToolCall()} @forge-ai-tool-field-changes-apply=${settle}></forge-ai-tool-field-changes>
    </div>
  `
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};

/** The renderer in a conversation, where an agent proposes updates to a long application form. */
export const InChat: Story = {
  render: () => html`
    ${storyStyles}
    <forge-card class="chat-card" no-padding>
      <forge-ai-chat-interface @forge-ai-tool-field-changes-apply=${settle}>
        <forge-ai-chat-header slot="header"></forge-ai-chat-header>
        <forge-ai-message-thread .messageItems=${messageItems} .tools=${tools}></forge-ai-message-thread>
        <forge-ai-prompt slot="prompt"></forge-ai-prompt>
      </forge-ai-chat-interface>
    </forge-card>
  `
};
