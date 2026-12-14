import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { CRYSTAL_INFO } from '../data/index.js';
import { getCrystalView } from '../data/crystalViews.js';
import { PAGE_SIZE, clampPage, getPageCount, paginate } from '../utils/pagination.js';
import CrystalPreview from '../components/CrystalPreview.jsx';
import './Home.css';

const PAGE_BUTTON_BASE =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const filteredCrystals = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return CRYSTAL_INFO;

    return CRYSTAL_INFO.filter(
      (crystal) =>
        crystal.name.toLowerCase().includes(keyword) ||
        crystal.formula.toLowerCase().includes(keyword) ||
        crystal.id.toLowerCase().includes(keyword)
    );
  }, [searchTerm]);

  const totalPages = getPageCount(filteredCrystals.length, PAGE_SIZE);
  const currentPage = clampPage(page, totalPages);
  const pageCrystals = paginate(filteredCrystals, currentPage, PAGE_SIZE);

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(1);
  };

  const goToPage = (nextPage) => {
    setPage(clampPage(nextPage, totalPages));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="home-container flex min-h-screen flex-col">
      <header className="home-hero border-b border-gray-200">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            Chemistry 3D
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            化学晶体可视化平台
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
            探索化学元素晶体结构，通过 3D 视图了解晶格构型、离子位置和化学键排列方式。
          </p>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
          <div className="mx-auto mb-10 max-w-xl">
            <div className="relative">
              <input
                type="search"
                aria-label="搜索晶体"
                placeholder="搜索晶体名称或化学式（如 NaCl、CsCl）"
                value={searchTerm}
                onChange={handleSearch}
                className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 shadow-sm outline-none transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
              <svg
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 16.65z"
                />
              </svg>
            </div>
          </div>

          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">全部 3D 视图</h2>
              <p className="mt-1 text-sm text-gray-500">
                共 {filteredCrystals.length} 个晶体，每页最多 {PAGE_SIZE} 个
              </p>
            </div>
          </div>

          {pageCrystals.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageCrystals.map((crystal) => {
                const view = getCrystalView(crystal.id);

                return (
                  <Link
                    key={crystal.id}
                    to={crystal.filePath}
                    aria-label={`查看 ${crystal.name} 3D 可视化`}
                    className="group flex flex-col rounded-2xl focus:outline-none"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-white via-gray-50 to-gray-100 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:border-blue-200 group-hover:shadow-xl group-focus-visible:ring-2 group-focus-visible:ring-blue-500 group-focus-visible:ring-offset-2">
                      {view ? (
                        <CrystalPreview {...view} />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                          暂无预览
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm backdrop-blur">
                        {crystal.formula}
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-gray-500 shadow-sm backdrop-blur">
                        {crystal.structure}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-3 px-1">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-gray-900 transition-colors group-hover:text-blue-600">
                          {crystal.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {crystal.spaceGroup} · 晶格常数 {crystal.latticeConstant} Å
                        </p>
                      </div>
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition-colors group-hover:border-blue-200 group-hover:text-blue-600">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <p className="text-base text-gray-500">没有找到匹配的晶体</p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                查看全部晶体
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex flex-col items-center gap-3" aria-label="分页">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`${PAGE_BUTTON_BASE} border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600`}
                >
                  上一页
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => goToPage(pageNumber)}
                      aria-current={pageNumber === currentPage ? 'page' : undefined}
                      aria-label={`第 ${pageNumber} 页`}
                      className={`${PAGE_BUTTON_BASE} ${
                        pageNumber === currentPage
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`${PAGE_BUTTON_BASE} border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600`}
                >
                  下一页
                </button>
              </div>
              <p className="text-sm text-gray-500">
                第 {currentPage} / {totalPages} 页
              </p>
            </nav>
          )}
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 text-center text-sm text-gray-500 sm:px-6">
          &copy; 2024 化学晶体可视化平台 | 基于 React &amp; Three.js 构建
        </div>
      </footer>
    </div>
  );
}
