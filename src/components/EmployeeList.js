import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Table, Form, Button } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workons, setWorkons] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedDeps, setSelectedDeps] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            axios.get(`${API_URL}/employees`),
            axios.get(`${API_URL}/departments`),
            axios.get(`${API_URL}/projects`),
            axios.get(`${API_URL}/workons`)
        ]).then(([empRes, depRes, proRes, workRes]) => {
            setEmployees(empRes.data);
            setDepartments(depRes.data);
            setProjects(proRes.data);
            setWorkons(workRes.data);
        }).catch(error => console.error('Error fetching data:', error));
    }, []);

    const getDepartmentName = (depId) => {
        const dep = departments.find(d => String(d.id) === String(depId));
        return dep ? dep.depName : '';
    };

    const getProjectsInfo = (empId) => {
        const joined = workons.filter(w => String(w.empId) === String(empId));
        if (joined.length === 0) return 'Has not participated';
        return joined.map(w => {
            const pro = projects.find(p => String(p.id) === String(w.proId));
            return `${pro ? pro.proName : ''} (${w.workHours} hours)`;
        }).join('; ');
    };

    const handleCheckDep = (depId) => {
        setSelectedDeps(prev =>
            prev.includes(depId) ? prev.filter(id => id !== depId) : [...prev, depId]
        );
    };

    const handleDelete = (empId) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này không?')) {
            axios.delete(`${API_URL}/employees/${empId}`)
                .then(() => setEmployees(prev => prev.filter(e => String(e.id) !== String(empId))))
                .catch(error => console.error('Error deleting employee:', error));
        }
    };

    const displayedEmployees = employees
        .filter(e => {
            const term = search.trim().toLowerCase();
            if (term === '') return true;
            return e.empName.firstName.toLowerCase().includes(term)
                || e.empName.lastName.toLowerCase().includes(term);
        })
        .filter(e => selectedDeps.length === 0 || selectedDeps.includes(String(e.depId)))
        .sort((a, b) => b.empSalary - a.empSalary);

    return (
        <Container fluid className="p-4">
            <h2 className="text-center mb-4">EMPLOYEE MANAGEMENT SYSTEM</h2>
            <Row>
                <Col md={2}>
                    <h5>Departments</h5>
                    {departments.map(dep => (
                        <Form.Check
                            key={dep.id}
                            type="checkbox"
                            id={`dep-${dep.id}`}
                            label={dep.depName}
                            checked={selectedDeps.includes(String(dep.id))}
                            onChange={() => handleCheckDep(String(dep.id))}
                        />
                    ))}
                </Col>
                <Col md={10}>
                    <Form.Control
                        type="text"
                        placeholder="Tìm kiếm nhân viên theo họ tên"
                        className="mb-3"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <Table striped bordered hover>
                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Salary</th>
                                <th>Gender</th>
                                <th>Department</th>
                                <th>Dependents</th>
                                <th>Projects (Total Hours)</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedEmployees.map(emp => (
                                <tr key={emp.id}>
                                    <td>{emp.id}</td>
                                    <td>{emp.empName.lastName} {emp.empName.firstName}</td>
                                    <td>{emp.empSalary.toLocaleString('vi-VN')} VND</td>
                                    <td>{emp.empGender}</td>
                                    <td>{getDepartmentName(emp.depId)}</td>
                                    <td>{emp.dependents.length} người</td>
                                    <td>{getProjectsInfo(emp.id)}</td>
                                    <td>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="me-2"
                                            onClick={() => navigate(`/employee/detail/${emp.id}`)}
                                        >
                                            Detail
                                        </Button>
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => handleDelete(emp.id)}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Col>
            </Row>
        </Container>
    );
}

export default EmployeeList;
