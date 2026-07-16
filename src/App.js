import { BrowserRouter, Routes, Route } from 'react-router-dom';
import EmployeeList from './components/EmployeeList';
import EmployeeDetail from './components/EmployeeDetail';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<EmployeeList />} />
                <Route path="/employee/detail/:id" element={<EmployeeDetail />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App;
