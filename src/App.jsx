import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Exam from './pages/Exam';
import Result from './pages/Result';
import Review from './pages/Review';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function Wrapped({ children }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Wrapped><Home /></Wrapped>} />
        <Route path="/exam/:mode" element={<Exam />} />
        <Route path="/result/:id" element={<Wrapped><Result /></Wrapped>} />
        <Route path="/review/:id" element={<Wrapped><Review /></Wrapped>} />
        <Route path="/profile" element={<Wrapped><Profile /></Wrapped>} />
        <Route path="/settings" element={<Wrapped><Settings /></Wrapped>} />
      </Routes>
    </AppProvider>
  );
}