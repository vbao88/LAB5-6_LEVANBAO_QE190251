import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Table, Button } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

function EmployeeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workons, setWorkons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            axios.get(`${API_URL}/employees/${id}`),
            axios.get(`${API_URL}/departments`),
            axios.get(`${API_URL}/projects`),
            axios.get(`${API_URL}/workons`)
        ]).then(([empRes, depRes, proRes, workRes]) => {
            setEmployee(empRes.data);
            setDepartments(depRes.data);
            setProjects(proRes.data);
            setWorkons(workRes.data);
            setLoading(false);
        }).catch(() => {
            alert('Nhân viên không tồn tại! Tự động quay về trang chủ.');
            navigate('/');
        });
    }, [id, navigate]);

    if (loading) {
        return <Container className="p-4"><h4>Loading information...</h4></Container>;
    }

    const dep = departments.find(d => String(d.id) === String(employee.depId));
    const joinedProjects = workons
        .filter(w => String(w.empId) === String(employee.id))
        .map(w => {
            const pro = projects.find(p => String(p.id) === String(w.proId));
            return { proName: pro ? pro.proName : '', workHours: w.workHours };
        });

    return (
        <Container className="p-4">
            <h3 className="mb-4">
                Employee Profile: {employee.empName.lastName} {employee.empName.firstName}
            </h3>
            <Row className="mb-2">
                <Col md={6}><strong>Mã nhân viên:</strong> {employee.id}</Col>
                <Col md={6}><strong>Giới tính:</strong> {employee.empGender}</Col>
            </Row>
            <Row className="mb-2">
                <Col md={6}><strong>Ngày sinh:</strong> {employee.empBirthdate}</Col>
                <Col md={6}>
                    <strong>Mức lương:</strong> {employee.empSalary.toLocaleString('vi-VN')} VND
                </Col>
            </Row>
            <Row className="mb-4">
                <Col md={6}><strong>Phòng ban:</strong> {dep ? dep.depName : ''}</Col>
                <Col md={6}>
                    <strong>Mã người giám sát:</strong>{' '}
                    {employee.supervisorId !== null ? employee.supervisorId : 'Không có'}
                </Col>
            </Row>

            <h5>Người phụ thuộc ({employee.dependents.length})</h5>
            {employee.dependents.length === 0 ? (
                <p><em>No dependents</em></p>
            ) : (
                <Table striped bordered hover>
                    <thead className="table-dark">
                        <tr>
                            <th>Họ và Tên</th>
                            <th>Ngày sinh</th>
                            <th>Quan hệ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employee.dependents.map((d, index) => (
                            <tr key={index}>
                                <td>{d.fullName}</td>
                                <td>{d.birthDate}</td>
                                <td>{d.relationship}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            <h5 className="mt-4">Dự án đang tham gia</h5>
            {joinedProjects.length === 0 ? (
                <p><em>Has not participated in any project</em></p>
            ) : (
                <ul>
                    {joinedProjects.map((p, index) => (
                        <li key={index}>
                            {p.proName} — Assigned hours: {p.workHours} hours
                        </li>
                    ))}
                </ul>
            )}

            <div className="text-end">
                <Button variant="secondary" onClick={() => navigate('/')}>
                    Quay lại danh sách
                </Button>
            </div>
        </Container>
    );
}

export default EmployeeDetail;
