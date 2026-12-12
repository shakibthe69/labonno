// Runtime validation coverage for: the invitation login and palace welcome flow
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('invitation access', () => {
  it('shows invalid feedback, then opens the palace for the intended guest', async () => {
    class MockAudio {
      static latest: MockAudio | undefined;
      paused = false;
      volume = 0;
      loop = false;
      preload = 'none';
      src: string;
      constructor(src: string) {
        this.src = src;
        MockAudio.latest = this;
      }
      play = vi.fn(() => Promise.resolve());
      pause() { this.paused = true; }
    }
    vi.stubGlobal('Audio', MockAudio);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Username'), 'someone-else');
    await user.type(screen.getByLabelText('Password'), 'incorrect');
    await user.click(screen.getByRole('button', { name: 'ENTER YOUR KINGDOM' }));
    expect(await screen.findByRole('alert')).toBeTruthy();

    await user.clear(screen.getByLabelText('Username'));
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Username'), 'labonno');
    await user.type(screen.getByLabelText('Password'), 'love');
    await user.click(screen.getByRole('button', { name: 'ENTER YOUR KINGDOM' }));

    expect(await screen.findByRole('heading', { name: 'WELCOME, YOUR HIGHNESS.' }, { timeout: 5000 })).toBeTruthy();
    expect(MockAudio.latest?.src).toContain('assets/audio/romantic-piano.mp3');
    expect(MockAudio.latest?.play).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Mute music' }));
    expect(screen.getByRole('button', { name: 'Unmute music' })).toBeTruthy();
  });
});
