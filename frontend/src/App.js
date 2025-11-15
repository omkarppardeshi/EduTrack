import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Container, Button } from 'reactstrap';
import StudentListPage from './component/Studentlistting';
import StudentForm from './component/StudentForm';
import StudentList from './component/Studentlistting';

export default function App() {
  return (
    <Container className="my-4">
      <Routes>
        <Route path="/" element={<StudentList />} />
      </Routes>
    </Container>
  );
}
