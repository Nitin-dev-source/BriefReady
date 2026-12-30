import { useEffect, useRef, useState } from 'react';
import AppHeader from '../components/AppHeader.jsx';
import WorkspaceHeader from '../components/WorkspaceHeader.jsx';
import RequestInput from '../components/RequestInput.jsx';
import AnalysisResults from '../components/AnalysisResults.jsx';
import ProjectBriefEditor from '../components/ProjectBriefEditor.jsx';
import DeliverablesChecklist from '../components/DeliverablesChecklist.jsx';
import ClientQuestions from '../components/ClientQuestions.jsx';
import { analyzeClientRequest } from '../services/api.js';
import { EMPTY_BRIEF } from '../utils/formatters.js';
import {
  clearWorkspace,
  loadWorkspace,
  saveWorkspace,
} from '../utils/storage.js';
import {
  ILLUSTRATIVE_BRIEF,
  ILLUSTRATIVE_DELIVERABLES,
  ILLUSTRATIVE_QUESTIONS,
  ILLUSTRATIVE_REQUEST,
  ILLUSTRATIVE_REQUIREMENTS,
} from '../data/illustrativeExample.js';

const MIN_REQUEST_LENGTH = 20;

export default function WorkspacePage() {
  const initialWorkspaceRef = useRef(undefined);
  if (initialWorkspaceRef.current === undefined) {
    initialWorkspaceRef.current = loadWorkspace();
  }
  const saved = initialWorkspaceRef.current;

  const [requestText, setRequestText] = useState(saved?.requestText ?? '');
  const [validationError, setValidationError] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [analysisNotice, setAnalysisNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [isIllustrative, setIsIllustrative] = useState(
    saved?.isIllustrative ?? false
  );
  const [requirements, setRequirements] = useState(saved?.requirements ?? []);
  const [contradictions, setContradictions] = useState(
    saved?.contradictions ?? []
  );
  const [brief, setBrief] = useState(saved?.brief ?? EMPTY_BRIEF);
  const [deliverables, setDeliverables] = useState(saved?.deliverables ?? []);
  const [questions, setQuestions] = useState(saved?.questions ?? []);

  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    saveWorkspace({
      requestText,
      isIllustrative,
      requirements,
      contradictions,
      brief,
      deliverables,
      questions,
    });
  }, [
    requestText,
    isIllustrative,
    requirements,
    contradictions,
    brief,
    deliverables,
    questions,
  ]);

  function handleRequestChange(value) {
    setRequestText(value);
    if (validationError) setValidationError('');
    if (analysisError) setAnalysisError('');
    if (analysisNotice) setAnalysisNotice('');
  }

  function handleClearRequest() {
    clearWorkspace();
    setRequestText('');
    setValidationError('');
    setAnalysisError('');
    setAnalysisNotice('');
    setIsIllustrative(false);
    setRequirements([]);
    setContradictions([]);
    setBrief(EMPTY_BRIEF);
    setDeliverables([]);
    setQuestions([]);
  }

  async function handleAnalyseRequest() {
    const trimmed = requestText.trim();

    if (!trimmed) {
      setValidationError(
        'Please paste an original client project request before analysing.'
      );
      setAnalysisError('');
      setAnalysisNotice('');
      return;
    }

    if (trimmed.length < MIN_REQUEST_LENGTH) {
      setValidationError(
        `Please enter at least ${MIN_REQUEST_LENGTH} characters so the client request has enough context to analyse.`
      );
      setAnalysisError('');
      setAnalysisNotice('');
      return;
    }

    setValidationError('');
    setAnalysisError('');
    setAnalysisNotice('');
    setIsLoading(true);

    try {
      const result = await analyzeClientRequest(requestText);
      setIsIllustrative(false);
      setRequirements(result.requirements || []);
      setContradictions(result.contradictions || []);
      setBrief(result.brief || EMPTY_BRIEF);
      setDeliverables(result.deliverables || []);
      setQuestions(result.questions || []);

      const downgraded = result?.meta?.downgradedCount ?? 0;
      const noticeParts = [
        `Analysed via ${result?.meta?.provider || 'AI'} (${result?.meta?.model || 'configured model'}).`,
        `Verified ${result?.meta?.evidenceVerifiedCount ?? 0} original quote(s).`,
      ];
      if (downgraded > 0) {
        noticeParts.push(
          `${downgraded} item(s) were moved from Confirmed to Unclear because exact supporting quotes could not be verified verbatim.`
        );
      }
      setAnalysisNotice(noticeParts.join(' '));
    } catch (err) {
      setAnalysisError(
        err.message || 'Analysis failed. Please verify backend and AI configuration.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleLoadExample() {
    setRequestText(ILLUSTRATIVE_REQUEST);
    setValidationError('');
    setAnalysisError('');
    setAnalysisNotice('');
    setIsIllustrative(true);
    setRequirements(ILLUSTRATIVE_REQUIREMENTS);
    setContradictions([]);
    setBrief(ILLUSTRATIVE_BRIEF);
    setDeliverables(ILLUSTRATIVE_DELIVERABLES.map((item) => ({ ...item })));
    setQuestions(ILLUSTRATIVE_QUESTIONS);
  }

  function handleResetWorkspace() {
    clearWorkspace();
    setRequestText('');
    setValidationError('');
    setAnalysisError('');
    setAnalysisNotice('');
    setIsIllustrative(false);
    setRequirements([]);
    setContradictions([]);
    setBrief(EMPTY_BRIEF);
    setDeliverables([]);
    setQuestions([]);
  }

  function handleToggleDeliverable(id) {
    setDeliverables((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to workspace
      </a>

      <AppHeader />

      <main id="main-content">
        <div className="hero-band">
          <div className="container hero-band__inner">
            <WorkspaceHeader
              isIllustrative={isIllustrative}
              onLoadExample={handleLoadExample}
              onResetWorkspace={handleResetWorkspace}
            />

            {isIllustrative && (
              <div className="notice-banner notice-banner--illustrative" role="note">
                <span>
                  <span className="notice-banner__title">
                    Illustrative Example – Not AI Generated:{' '}
                  </span>
                  Sample data is loaded solely to demonstrate BriefReady&apos;s
                  workflow and editing controls.
                </span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={handleResetWorkspace}
                >
                  Clear Example
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="workspace">
          <div className="container workspace-overlap workspace-stack">
            <RequestInput
              value={requestText}
              onChange={handleRequestChange}
              onClear={handleClearRequest}
              onAnalyse={handleAnalyseRequest}
              validationError={validationError}
              analysisError={analysisError}
              analysisNotice={analysisNotice}
              isLoading={isLoading}
            />

            <AnalysisResults
              requirements={requirements}
              contradictions={contradictions}
              isLoading={isLoading}
              isIllustrative={isIllustrative}
              onLoadExample={handleLoadExample}
            />

            <ProjectBriefEditor
              brief={brief}
              onSave={setBrief}
              isIllustrative={isIllustrative}
            />

            <DeliverablesChecklist
              items={deliverables}
              onToggleItem={handleToggleDeliverable}
              isIllustrative={isIllustrative}
              onLoadExample={handleLoadExample}
            />

            <ClientQuestions
              questions={questions}
              isIllustrative={isIllustrative}
              onLoadExample={handleLoadExample}
            />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <span>
            <span className="app-footer__brand">BriefReady</span> · Evidence-first
            project brief assistant
          </span>
          <span>Code of Duty – Round 2 · Team CodeStrom</span>
        </div>
      </footer>
    </>
  );
}
