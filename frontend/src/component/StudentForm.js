import React, { useEffect, useState } from 'react';
import {
  Card, CardBody, Form, FormGroup, Label, Input, Button
} from 'reactstrap';
import Swal from 'sweetalert2';
import API from '../api';

export default function StudentForm({ onSaved, editing }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setEmail(editing.email);
      setPhone(editing.phone || '');
    } else {
      setName('');
      setEmail('');
      setPhone('');
    }
  }, [editing]);

  const submit = async (e) => {
    e.preventDefault();

    try {
      if (editing) {
        await API.put(`/students/${editing.id}`, { name, email, phone });
        Swal.fire('Updated', 'Student updated', 'success');
      } else {
        await API.post('/students', { name, email, phone });
        Swal.fire('Created', 'Student created', 'success');
      }

      onSaved();
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.error || err.message, 'error');
    }
  };

  return (
    <Card className="mb-3">
      <CardBody>
        <h5>{editing ? 'Edit Student' : 'Add Student'}</h5>
        <Form onSubmit={submit}>
          <FormGroup>
            <Label>Name</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormGroup>

          <FormGroup>
            <Label>Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormGroup>

          <FormGroup>
            <Label>Phone</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormGroup>

          <Button color="primary" type="submit" className="me-2">
            {editing ? 'Update' : 'Create'}
          </Button>

          <Button
            color="secondary"
            outline
            type="button"
            onClick={() => {
              setName('');
              setEmail('');
              setPhone('');
            }}
          >
            Clear
          </Button>
        </Form>
        
      </CardBody>
    </Card>
  );
}
