// Messages for Say It For Me (/shelf/say-it-for-me). {hi} becomes "Hi Sam," or "Hi,".
// Work and everyday admin only. Words for relationships belong to the
// AuDHD Relationships Playbook, which this tool leads to.
export type Message = { id: string; group: 'Work' | 'People' | 'Life admin'; label: string; warm: string; direct: string };

export const MESSAGES: Message[] = [
  { id: 'quiet', group: 'Work', label: 'Ask for less noise at work',
    warm: '{hi}\n\nI do my best work when I’m not fighting the noise around me. Could I wear headphones, or work somewhere quieter when I need to focus? I’d be happy to try it for two weeks and then talk about how it’s going.\n\nThank you for thinking about it.',
    direct: '{hi}\n\nThe noise is making it hard for me to focus. I’d like to wear headphones or work somewhere quieter for focused tasks. Can we agree a start date this week?\n\nThanks' },
  { id: 'written', group: 'Work', label: 'Ask for instructions in writing',
    warm: '{hi}\n\nI take things in much better when I can read them back. Could you send me the main points in writing after we talk, even just a few bullets? It means I get it right first time.\n\nThank you!',
    direct: '{hi}\n\nPlease could you send me tasks in writing, with the deadline? I work more accurately that way.\n\nThanks' },
  { id: 'clear', group: 'Work', label: 'Ask what “finished” looks like',
    warm: '{hi}\n\nThanks for this. So I get it right, could you tell me what finished looks like, when you need it, and which part matters most?',
    direct: '{hi}\n\nBefore I start: what does finished look like, when is it due, and what matters most?' },
  { id: 'extension', group: 'Work', label: 'Ask for more time',
    warm: '{hi}\n\nI want to be upfront with you: I’m not going to finish this to a standard I’m happy with by the deadline. Could I have a few more days? I can send you what I have so far, so you’re not left waiting.\n\nThank you for understanding.',
    direct: '{hi}\n\nI need more time to finish this properly. Can we move the deadline by a few days? I can send what I have so far today.\n\nThanks' },
  { id: 'camera', group: 'Work', label: 'Keep my camera off in a meeting',
    warm: '{hi}\n\nI’ll have my camera off today. I listen much better that way, and I’m fully here. I’ll use the chat if that’s easier than jumping in.',
    direct: '{hi}\n\nI’ll have my camera off for this one. I’m listening, and I’ll use the chat.' },
  { id: 'late', group: 'People', label: 'Reply after weeks of silence',
    warm: '{hi}\n\nI saw your message, wanted to answer it properly, and then it got away from me. I’m sorry for the wait. I haven’t forgotten you. How are you doing?',
    direct: '{hi}\n\nSorry for the slow reply. I’m back on it now. Is this still useful to you?' },
  { id: 'cancel', group: 'People', label: 'Cancel plans',
    warm: '{hi}\n\nI’m really sorry, I don’t have the energy for our plans, and I’d rather be honest than turn up half there. I do want to see you. Could we pick another day?',
    direct: '{hi}\n\nI need to cancel, I’m out of energy. Can we pick another day?' },
  { id: 'no', group: 'People', label: 'Say no to a request',
    warm: '{hi}\n\nThank you for thinking of me. I can’t take this on right now, and I’d rather say so than let you down later. I hope it goes really well.',
    direct: '{hi}\n\nI can’t do this one. Thanks for asking me.' },
  { id: 'leave', group: 'People', label: 'Say I might leave early',
    warm: '{hi}\n\nI’m looking forward to it. Just so you know, I may slip out early if I run out of energy. It won’t mean I’m not having a good time.',
    direct: '{hi}\n\nI’ll be there. I may leave early if I get tired, so please don’t worry if I do.' },
  { id: 'email', group: 'Life admin', label: 'Ask to use email, not the phone',
    warm: '{hi}\n\nI find phone calls difficult. Could we sort this out by email instead? I check it regularly, and it means I’ll have everything written down.\n\nThank you.',
    direct: '{hi}\n\nPlease contact me by email rather than phone. I find calls difficult and need things in writing.\n\nThank you' },
  { id: 'invoice', group: 'Life admin', label: 'Chase money I’m owed',
    warm: '{hi}\n\nI hope you’re well. I’m just checking on my invoice, which is now past its due date. Could you let me know when it will be paid? If something’s holding it up, tell me and we can sort it out.\n\nThank you.',
    direct: '{hi}\n\nMy invoice is now overdue. Please could you pay it this week, or tell me the date it will be paid?\n\nThank you' },
  { id: 'forgot', group: 'Life admin', label: 'Say sorry for a missed appointment',
    warm: '{hi}\n\nI’m so sorry, I missed my appointment. I didn’t mean to waste your time. Could I book another one? A reminder the day before would really help me, if you can send one.\n\nThank you.',
    direct: '{hi}\n\nI missed my appointment, sorry. Can I rebook, and can you send me a reminder the day before?\n\nThank you' },
];
export const fill = (text: string, name = '') => text.replace('{hi}', name.trim() ? `Hi ${name.trim()},` : 'Hi,');
