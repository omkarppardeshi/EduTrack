import React, { useState } from 'react';
import {
  Form, FormGroup, Input, Button
} from 'reactstrap';
import Swal from 'sweetalert2';
import API from '../api';

export default function MarkForm({ studentId, onSaved }) {
  const [subject, setSubject] = useState('');
  const [marks, setMarks] = useState('');

  const submit = async (e) => {
    e.preventDefault();

    try {
      await API.post('/marks', {
        student_id: studentId,
        subject,
        marks: parseInt(marks, 10)
      });

      Swal.fire('Saved', 'Mark added', 'success');
      setSubject('');
      setMarks('');

      onSaved();
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.error || err.message, 'error');
    }
  };

  return (
    <Form onSubmit={submit} className="d-flex gap-2">
      <FormGroup className="flex-grow-1">
        <Input
          required
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </FormGroup>

      <FormGroup className="flex-grow-1">
        <Input
          type="number"
          required
          placeholder="Marks"
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
        />
      </FormGroup>

      <Button color="success">Add</Button>
    </Form>
  );
}
