import React, { useEffect, useState } from 'react';
import {
  Card, CardBody, Button, ListGroup, ListGroupItem
} from 'reactstrap';
import Swal from 'sweetalert2';
import { MdDelete } from "react-icons/md";
import API from '../api';
import MarkForm from './MarkForm';

export default function StudentDetails({ id, onClose }) {
  const [student, setStudent] = useState(null);

  const fetchDetails = async () => {
    try {
      const res = await API.get(`/students/${id}`);
      setStudent(res.data);
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.error || err.message, 'error');
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const deleteMark = async (markId) => {
    const confirm = await Swal.fire({
      title: 'Delete mark?',
      showCancelButton: true,
      confirmButtonText: 'Yes'
    });
    if (!confirm.isConfirmed) return;

    await API.delete(`/marks/${markId}`);
    fetchDetails();
  };

  if (!student) return <p>Loading...</p>;

  return (
    <Card>
      <CardBody>
        <div className="d-flex justify-content-between">
          <h5>Student Details</h5>
          <Button size="sm" color="secondary" outline onClick={onClose}>
            Close
          </Button>
        </div>

        <p>
          <strong>{student.name}</strong>
          <br />
          {student.email}
          <br />
          {student.phone}
        </p>

        <h6>Marks</h6>
        <ListGroup className="mb-3">
          {student.marks.map((m) => (
            <ListGroupItem
              key={m.id}
              className="d-flex justify-content-between"
            >
              <div>
                {m.subject} — {m.marks}
              </div>
              <Button size="sm" color="danger" onClick={() => deleteMark(m.id)}>
                <MdDelete />
              </Button>
            </ListGroupItem>
          ))}

          {student.marks.length === 0 && (
            <ListGroupItem>No marks yet</ListGroupItem>
          )}
        </ListGroup>

        <MarkForm studentId={student.id} onSaved={fetchDetails} />
      </CardBody>
    </Card>
  );
}
