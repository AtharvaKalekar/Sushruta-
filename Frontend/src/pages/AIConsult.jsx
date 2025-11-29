import AIConsultSidebar from '../components/AIConsultSidebar';

const AIConsult = () => {
  return (
    <div className="h-[calc(100vh-200px)]">
      <h1 className="text-3xl font-bold text-secondary mb-6">AI Consult</h1>
      <div className="h-full">
        <AIConsultSidebar patient={null} />
      </div>
    </div>
  );
};

export default AIConsult;

