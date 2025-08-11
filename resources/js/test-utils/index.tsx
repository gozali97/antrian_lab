import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { router } from '@inertiajs/react';

// Mock data for testing
export const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  role: 'admin' as const,
};

export const mockJenisPemeriksaan = {
  id: 1,
  nama: 'Tes Darah',
  kode: 'TD',
  deskripsi: 'Pemeriksaan darah lengkap',
  harga: 50000,
  estimasi_waktu: 30,
  persiapan: 'Puasa 8-12 jam',
  created_at: '2025-01-01T00:00:00.000Z',
  updated_at: '2025-01-01T00:00:00.000Z',
};

export const mockAntrian = {
  id: 1,
  nomor_antrian: 'A001',
  nik: '1234567890123456',
  nama: 'John Doe',
  alamat: 'Jakarta',
  no_hp: '081234567890',
  tanggal_lahir: '1990-01-01',
  jenis_kelamin: 'L' as const,
  status: 'menunggu' as const,
  waktu_daftar: '2025-01-01T08:00:00.000Z',
  waktu_panggil: null,
  waktu_selesai: null,
  jenis_pemeriksaan_id: 1,
  user_id: 1,
  created_at: '2025-01-01T08:00:00.000Z',
  updated_at: '2025-01-01T08:00:00.000Z',
  jenis_pemeriksaan: mockJenisPemeriksaan,
  user: mockUser,
};

// Custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialProps?: any;
}

const customRender = (
  ui: ReactElement,
  options?: CustomRenderOptions
) => {
  const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    return (
      <div data-testid="test-wrapper">
        {children}
      </div>
    );
  };

  return render(ui, { wrapper: AllTheProviders, ...options });
};

// Helper functions for testing
export const createMockPageProps = (overrides = {}) => ({
  auth: {
    user: mockUser,
  },
  flash: {},
  errors: {},
  ...overrides,
});

export const mockInertiaVisit = jest.fn();
export const mockInertiaPost = jest.fn();
export const mockInertiaPut = jest.fn();
export const mockInertiaDelete = jest.fn();

// Mock router methods
beforeEach(() => {
  jest.clearAllMocks();

  // Reset router mocks
  (router.visit as jest.Mock) = mockInertiaVisit;
  (router.post as jest.Mock) = mockInertiaPost;
  (router.put as jest.Mock) = mockInertiaPut;
  (router.delete as jest.Mock) = mockInertiaDelete;
});

// Re-export everything from React Testing Library
export * from '@testing-library/react';
export { customRender as render };

// Helper to wait for async operations
export const waitForAsync = () => new Promise(resolve => setTimeout(resolve, 0));

// Helper to create mock events
export const createMockEvent = (overrides = {}) => ({
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
  target: { value: '' },
  ...overrides,
});

// Helper for testing form submissions
export const submitForm = async (form: HTMLFormElement) => {
  const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(submitEvent);
  await waitForAsync();
};
