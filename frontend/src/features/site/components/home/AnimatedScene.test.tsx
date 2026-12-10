import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMotionStore } from '@/stores/motion-store';
import { renderWithProviders } from '@/test/render';
import { AnimatedScene } from './AnimatedScene';

describe('AnimatedScene', () => {
  afterEach(() => {
    useMotionStore.setState({ isPaused: false });
  });

  it('lets the visitor pause and resume the animation inside it', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AnimatedScene>
        <svg data-testid="scene" />
      </AnimatedScene>,
    );
    const scene = screen.getByTestId('scene').parentElement!;

    expect(scene).not.toHaveClass('**:motion-paused');
    await user.click(screen.getByRole('button', { name: 'Pause the decorative animation' }));
    expect(scene).toHaveClass('**:motion-paused');
    await user.click(screen.getByRole('button', { name: 'Play the decorative animation' }));
    expect(scene).not.toHaveClass('**:motion-paused');
  });
});
