import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/shared/lib/query-client';
import { RootGate } from '@/app/RootGate';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="*" element={<RootGate />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
