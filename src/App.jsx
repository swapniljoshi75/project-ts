import { Header } from './components/Header/Header';
import { Landing } from './components/Landing/Landing';

export default function App() {
  return (
    <div className="flex h-full flex-col">
      <Header />
      <Landing />
    </div>
  );
}
