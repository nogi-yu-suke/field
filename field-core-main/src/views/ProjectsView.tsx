import { AlertCircle, Building2, MapPin, RefreshCw } from 'lucide-react';
import { useProjects, type ProjectStatus } from '@/lib/workspaces';

const statusLabels: Record<ProjectStatus, string> = {
  planning: '計画中',
  active: '進行中',
  paused: '一時停止',
  completed: '完了',
  archived: 'アーカイブ',
};

function formatDate(value: string | null) {
  return value ? value.replace(/-/g, '/') : null;
}

type ProjectsViewProps = {
  userId: string;
  workspaceId: string | null;
  workspaceName: string;
};

function ProjectsView({ userId, workspaceId, workspaceName }: ProjectsViewProps) {
  const { data, error, isLoading, isValidating, mutate } = useProjects(userId, workspaceId);

  return (
    <div className="page-enter">
      <header className="page-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" />PROJECTS</div>
          <h1>現場一覧</h1>
          <p>{workspaceName ? `${workspaceName} の現場` : 'ワークスペースを選択してください'}</p>
        </div>
      </header>

      <section className="panel project-list" aria-label="現場一覧" aria-busy={isLoading}>
        {isLoading ? (
          <ul className="project-skeletons" aria-label="読み込み中">
            {[0, 1, 2].map((index) => (
              <li className="project-skeleton" key={index} />
            ))}
          </ul>
        ) : null}

        {!isLoading && error ? (
          <div className="project-state project-state-error" role="alert">
            <AlertCircle size={22} aria-hidden="true" />
            <strong>現場一覧を取得できませんでした</strong>
            <p>通信状況を確認して、もう一度お試しください。</p>
            <button className="project-retry" type="button" onClick={() => void mutate()} disabled={isValidating}>
              <RefreshCw size={15} aria-hidden="true" />
              再読み込み
            </button>
          </div>
        ) : null}

        {!isLoading && !error && data && data.length === 0 ? (
          <div className="project-state">
            <Building2 size={22} aria-hidden="true" />
            <strong>このワークスペースには現場がまだありません</strong>
            <p>現場が登録されると、ここに表示されます。</p>
          </div>
        ) : null}

        {!isLoading && !error && data && data.length > 0 ? (
          <ul className="project-rows">
            {data.map((project) => {
              const startedOn = formatDate(project.started_on);
              return (
                <li className="project-row" key={project.id}>
                  <div className="project-main">
                    <strong>{project.name}</strong>
                    <span className="project-meta">
                      <span>{project.project_code}</span>
                      {project.location ? (
                        <span className="project-location"><MapPin size={12} aria-hidden="true" />{project.location}</span>
                      ) : null}
                    </span>
                  </div>
                  <span className={`project-status project-status-${project.status}`}>
                    {statusLabels[project.status] ?? project.status}
                  </span>
                  <div className="project-period">
                    <small>期間</small>
                    <span>{startedOn ? `${startedOn} 〜` : '未設定'}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

export default ProjectsView;
