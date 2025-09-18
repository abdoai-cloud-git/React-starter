import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Minimal AuthContext mock provider
import { AuthContext } from '../contexts/AuthContext';

import HomePage from '../pages/HomePage';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <AuthContext.Provider value={{ currentUser: null, loading: false }}>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('HomePage', () => {
  it('renders CTA when user is not authenticated', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText(/Get started/i)).toBeInTheDocument();
  });
});