const API_BASE = 'https://api.openf1.org/v1';
const DEFAULT_HEADSHOT = 'https://media.formula1.com/d_driver_fallback_image.png';
const chartRegistry = [];
const IMAGE_MANIFEST_PATH = './data/image-cache.json';
const LIVE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const FALLBACK_SITE_DATA = {
  source: 'fallback',
  session: {
    session_key: 11245,
    session_name: 'Race',
    session_type: 'Race',
    date_start: '2026-03-15T07:00:00+00:00',
    date_end: '2026-03-15T09:00:00+00:00',
    meeting_key: 1280,
    circuit_short_name: 'Shanghai',
    location: 'Shanghai',
    country_name: 'China',
    year: 2026
  },
  meeting: {
    meeting_name: 'Chinese Grand Prix',
    meeting_official_name: 'FORMULA 1 HEINEKEN CHINESE GRAND PRIX 2026',
    location: 'Shanghai',
    country_name: 'China',
    circuit_short_name: 'Shanghai',
    circuit_image: 'https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Track%20icons%204x3/China%20carbon.png',
    country_flag: 'https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Flags%2016x9/china-flag.png',
    year: 2026
  },
  sessions: [
    { session_name: 'Practice 1', session_type: 'Practice', date_start: '2026-03-13T03:30:00+00:00', date_end: '2026-03-13T04:30:00+00:00' },
    { session_name: 'Sprint Qualifying', session_type: 'Qualifying', date_start: '2026-03-13T07:30:00+00:00', date_end: '2026-03-13T08:14:00+00:00' },
    { session_name: 'Sprint', session_type: 'Race', date_start: '2026-03-14T03:00:00+00:00', date_end: '2026-03-14T04:00:00+00:00' },
    { session_name: 'Qualifying', session_type: 'Qualifying', date_start: '2026-03-14T07:00:00+00:00', date_end: '2026-03-14T08:00:00+00:00' },
    { session_name: 'Race', session_type: 'Race', date_start: '2026-03-15T07:00:00+00:00', date_end: '2026-03-15T09:00:00+00:00' }
  ],
  driverStandings: [
    { driver_number: 63, position_current: 1, position_start: 1, points_current: 51, points_start: 33, full_name: 'George Russell', team_name: 'Mercedes', team_colour: '27F4D2', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'RUS' },
    { driver_number: 12, position_current: 2, position_start: 2, points_current: 47, points_start: 22, full_name: 'Kimi Antonelli', team_name: 'Mercedes', team_colour: '27F4D2', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'ANT' },
    { driver_number: 16, position_current: 3, position_start: 3, points_current: 34, points_start: 22, full_name: 'Charles Leclerc', team_name: 'Ferrari', team_colour: 'DC0000', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'LEC' },
    { driver_number: 44, position_current: 4, position_start: 4, points_current: 33, points_start: 18, full_name: 'Lewis Hamilton', team_name: 'Ferrari', team_colour: 'DC0000', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'HAM' },
    { driver_number: 87, position_current: 5, position_start: 7, points_current: 17, points_start: 7, full_name: 'Oliver Bearman', team_name: 'Haas F1 Team', team_colour: 'B6BABD', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'BEA' },
    { driver_number: 1, position_current: 6, position_start: 5, points_current: 15, points_start: 15, full_name: 'Lando Norris', team_name: 'McLaren', team_colour: 'F47600', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'NOR' },
    { driver_number: 10, position_current: 7, position_start: 12, points_current: 9, points_start: 1, full_name: 'Pierre Gasly', team_name: 'Alpine', team_colour: 'FF87BC', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'GAS' },
    { driver_number: 3, position_current: 8, position_start: 6, points_current: 8, points_start: 8, full_name: 'Max Verstappen', team_name: 'Red Bull Racing', team_colour: '3671C6', headshot_url: DEFAULT_HEADSHOT, name_acronym: 'VER' }
  ],
  teamStandings: [
    { team_name: 'Mercedes', position_current: 1, position_start: 1, points_current: 98, points_start: 55 },
    { team_name: 'Ferrari', position_current: 2, position_start: 2, points_current: 67, points_start: 40 },
    { team_name: 'McLaren', position_current: 3, position_start: 3, points_current: 18, points_start: 18 },
    { team_name: 'Haas F1 Team', position_current: 4, position_start: 5, points_current: 17, points_start: 7 },
    { team_name: 'Red Bull Racing', position_current: 5, position_start: 4, points_current: 12, points_start: 8 }
  ],
  raceControl: [
    { category: 'Flag', flag: 'GREEN', scope: 'Track', lap_number: 1, date: '2026-03-15T06:20:01+00:00', message: 'GREEN LIGHT - PIT EXIT OPEN' },
    { category: 'Other', flag: null, scope: null, lap_number: 1, date: '2026-03-15T06:30:01+00:00', message: 'PIT EXIT CLOSED' },
    { category: 'Flag', flag: 'DOUBLE YELLOW', scope: 'Sector', lap_number: 1, date: '2026-03-15T06:32:39+00:00', message: 'DOUBLE YELLOW IN TRACK SECTOR 11' },
    { category: 'Flag', flag: 'CLEAR', scope: 'Sector', lap_number: 1, date: '2026-03-15T06:34:35+00:00', message: 'CLEAR IN TRACK SECTOR 12' }
  ],
  weather: [
    { date: '2026-03-15T06:08:35.739000+00:00', air_temperature: 16.3, humidity: 51.1, rainfall: 0, wind_speed: 2.1, track_temperature: 26.5 },
    { date: '2026-03-15T06:25:35.739000+00:00', air_temperature: 16.8, humidity: 50.2, rainfall: 0, wind_speed: 2.4, track_temperature: 27.2 },
    { date: '2026-03-15T06:45:35.739000+00:00', air_temperature: 17.1, humidity: 49.4, rainfall: 0, wind_speed: 2.8, track_temperature: 28.1 },
    { date: '2026-03-15T07:05:35.739000+00:00', air_temperature: 17.4, humidity: 48.7, rainfall: 0, wind_speed: 3.1, track_temperature: 29.4 }
  ],
  currentPositions: [
    { position: 1, driver_number: 12, full_name: 'Kimi Antonelli', team_name: 'Mercedes', team_colour: '27F4D2', headshot_url: DEFAULT_HEADSHOT },
    { position: 2, driver_number: 63, full_name: 'George Russell', team_name: 'Mercedes', team_colour: '27F4D2', headshot_url: DEFAULT_HEADSHOT },
    { position: 3, driver_number: 44, full_name: 'Lewis Hamilton', team_name: 'Ferrari', team_colour: 'DC0000', headshot_url: DEFAULT_HEADSHOT },
    { position: 4, driver_number: 16, full_name: 'Charles Leclerc', team_name: 'Ferrari', team_colour: 'DC0000', headshot_url: DEFAULT_HEADSHOT },
    { position: 5, driver_number: 81, full_name: 'Oscar Piastri', team_name: 'McLaren', team_colour: 'F47600', headshot_url: DEFAULT_HEADSHOT },
    { position: 6, driver_number: 1, full_name: 'Lando Norris', team_name: 'McLaren', team_colour: 'F47600', headshot_url: DEFAULT_HEADSHOT }
  ],
  archiveMeetings: [
    { meeting_key: 1279, meeting_name: 'Australian Grand Prix', country_name: 'Australia', location: 'Melbourne', year: 2026, date_start: '2026-03-01T04:00:00+00:00' },
    { meeting_key: 1278, meeting_name: 'Bahrain Grand Prix', country_name: 'Bahrain', location: 'Sakhir', year: 2026, date_start: '2026-02-15T15:00:00+00:00' },
    { meeting_key: 1260, meeting_name: 'Abu Dhabi Grand Prix', country_name: 'UAE', location: 'Yas Marina', year: 2025, date_start: '2025-12-07T13:00:00+00:00' },
    { meeting_key: 1259, meeting_name: 'Las Vegas Grand Prix', country_name: 'USA', location: 'Las Vegas', year: 2025, date_start: '2025-11-23T06:00:00+00:00' }
  ],
  archiveResults: [
    { meeting_name: 'Chinese Grand Prix', session_name: 'Race', winner_name: 'Kimi Antonelli', team_name: 'Mercedes', points: 25, gap_to_leader: 0, position: 1, year: 2026 },
    { meeting_name: 'Australian Grand Prix', session_name: 'Race', winner_name: 'George Russell', team_name: 'Mercedes', points: 25, gap_to_leader: 0, position: 1, year: 2026 },
    { meeting_name: 'Abu Dhabi Grand Prix', session_name: 'Race', winner_name: 'Lando Norris', team_name: 'McLaren', points: 25, gap_to_leader: 0, position: 1, year: 2025 },
    { meeting_name: 'Las Vegas Grand Prix', session_name: 'Race', winner_name: 'Max Verstappen', team_name: 'Red Bull Racing', points: 25, gap_to_leader: 0, position: 1, year: 2025 }
  ],
  seasonStats: [
    { year: 2026, meetings: 3 },
    { year: 2025, meetings: 24 },
    { year: 2024, meetings: 24 },
    { year: 2023, meetings: 23 }
  ]
};

let siteDataPromise;
let imageManifestPromise;
let liveRefreshTimer;

function qs(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDateTime(value) {
  if (!value) return '--';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(value));
}

function formatTime(value) {
  if (!value) return '--';
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(value));
}

function formatLastUpdated(value) {
  if (!value) return '--';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(value));
}

function formatDelta(delta) {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '0';
}

function deltaClass(delta) {
  if (delta > 0) return 'delta-up';
  if (delta < 0) return 'delta-down';
  return 'delta-flat';
}

function teamColor(value, fallback = '#2ec7ff') {
  if (!value) return fallback;
  return value.startsWith('#') ? value : `#${value}`;
}

function destroyCharts() {
  while (chartRegistry.length) {
    const chart = chartRegistry.pop();
    chart.destroy();
  }
}

function mountChart(canvasId, config) {
  const canvas = qs(canvasId);
  if (!canvas || typeof Chart === 'undefined') return;
  const chart = new Chart(canvas.getContext('2d'), config);
  chartRegistry.push(chart);
}

async function fetchJson(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${path} (${response.status})`);
  }
  return response.json();
}

async function loadImageManifest() {
  if (!imageManifestPromise) {
    imageManifestPromise = (async () => {
      if (window.__IMAGE_CACHE__) {
        return window.__IMAGE_CACHE__;
      }

      try {
        const response = await fetch(IMAGE_MANIFEST_PATH, { cache: 'no-cache' });
        if (!response.ok) {
          throw new Error(`Image manifest missing: ${response.status}`);
        }
        return response.json();
      } catch (error) {
        console.warn('Local image manifest unavailable, using remote image URLs.', error);
        return { driver_assets: {}, meeting_assets: {} };
      }
    })();
  }

  return imageManifestPromise;
}

function applyLocalImagePaths(data, manifest) {
  const driverAssets = manifest?.driver_assets || {};
  const meetingAssets = manifest?.meeting_assets || {};
  const version = manifest?.generated_at ? encodeURIComponent(manifest.generated_at) : '';
  const withVersion = (path) => {
    if (!path || !version || /^https?:\/\//.test(path)) {
      return path;
    }
    return `${path}?v=${version}`;
  };

  const withLocalDriverImage = (driver) => {
    const asset = driverAssets[String(driver.driver_number)] || {};
    return {
      ...driver,
      headshot_url: withVersion(asset.headshot_url) || driver.headshot_url || DEFAULT_HEADSHOT
    };
  };

  const meetingAsset = meetingAssets[String(data.meeting?.meeting_key || data.session?.meeting_key)] || {};

  return {
    ...data,
    meeting: {
      ...data.meeting,
      circuit_image: withVersion(meetingAsset.circuit_image) || data.meeting?.circuit_image,
      country_flag: withVersion(meetingAsset.country_flag) || data.meeting?.country_flag
    },
    driverStandings: (data.driverStandings || []).map(withLocalDriverImage),
    currentPositions: (data.currentPositions || []).map(withLocalDriverImage)
  };
}

function mergeLiveData(session, meeting, sessions, drivers, driverStandings, teamStandings, raceControl, weather, positions) {
  const driversByNumber = new Map(drivers.map((driver) => [driver.driver_number, driver]));

  const mergedDriverStandings = [...driverStandings]
    .map((entry) => ({ ...driversByNumber.get(entry.driver_number), ...entry }))
    .sort((a, b) => a.position_current - b.position_current);

  const latestPositionTime = positions.reduce((latest, item) => {
    if (!latest || item.date > latest) return item.date;
    return latest;
  }, '');

  const currentPositions = positions
    .filter((item) => item.date === latestPositionTime)
    .map((item) => ({ ...driversByNumber.get(item.driver_number), ...item }))
    .sort((a, b) => a.position - b.position);

  const sortedTeamStandings = [...teamStandings].sort((a, b) => a.position_current - b.position_current);
  const sortedSessions = [...sessions].sort((a, b) => a.date_start.localeCompare(b.date_start));
  const sortedWeather = [...weather].sort((a, b) => a.date.localeCompare(b.date));
  const sortedRaceControl = [...raceControl].sort((a, b) => b.date.localeCompare(a.date));

  return {
    source: 'live',
    session,
    meeting,
    sessions: sortedSessions,
    driverStandings: mergedDriverStandings,
    teamStandings: sortedTeamStandings,
    raceControl: sortedRaceControl,
    weather: sortedWeather,
    currentPositions
  };
}

function summarizeArchiveResults(meetings, sessionsByMeeting, resultsBySession, driversByNumber) {
  return meetings.map((meeting) => {
    const availableSessions = sessionsByMeeting.get(meeting.meeting_key) || [];
    const raceSession = availableSessions.find((entry) => entry.session_type === 'Race') || availableSessions[0];
    const winner = raceSession ? (resultsBySession.get(raceSession.session_key) || []).find((entry) => entry.position === 1) : null;
    const driver = winner ? driversByNumber.get(winner.driver_number) : null;

    return {
      meeting_name: meeting.meeting_name,
      session_name: raceSession?.session_name || 'Session',
      winner_name: driver?.full_name || `Driver ${winner?.driver_number ?? '--'}`,
      team_name: driver?.team_name || '--',
      points: winner?.points ?? '--',
      gap_to_leader: winner?.gap_to_leader ?? 0,
      position: winner?.position ?? '--',
      year: meeting.year
    };
  });
}

async function loadArchiveData(currentSessionKey, currentMeetingKey, currentYear, currentDrivers) {
  const nowIso = new Date().toISOString();
  const candidateYears = [currentYear, currentYear - 1, currentYear - 2, 2023]
    .filter((year, index, list) => year >= 2023 && list.indexOf(year) === index);
  const meetingsByYear = await Promise.all(candidateYears.map((year) => fetchJson(`/meetings?year=${year}`)));
  const seasonStats = candidateYears.map((year, index) => ({ year, meetings: meetingsByYear[index].length }));

  const archiveMeetings = meetingsByYear
    .flat()
    .filter((meeting) => meeting.meeting_key !== currentMeetingKey)
    .filter((meeting) => (meeting.date_end || meeting.date_start) <= nowIso)
    .sort((a, b) => b.date_start.localeCompare(a.date_start))
    .slice(0, 8);

  const sessionLists = await Promise.all(archiveMeetings.map((meeting) => fetchJson(`/sessions?meeting_key=${meeting.meeting_key}`)));
  const sessionsByMeeting = new Map(archiveMeetings.map((meeting, index) => [meeting.meeting_key, sessionLists[index]]));
  const raceSessions = sessionLists
    .flat()
    .filter((session) => session.session_key !== currentSessionKey && session.session_type === 'Race')
    .sort((a, b) => b.date_start.localeCompare(a.date_start))
    .slice(0, 6);

  const resultLists = await Promise.all(
    raceSessions.map(async (session) => {
      try {
        return await fetchJson(`/session_result?session_key=${session.session_key}`);
      } catch (error) {
        console.warn(`Skipping missing session_result for session_key=${session.session_key}`, error);
        return [];
      }
    })
  );
  const driverLists = await Promise.all(
    raceSessions.map(async (session) => {
      try {
        return await fetchJson(`/drivers?session_key=${session.session_key}`);
      } catch (error) {
        console.warn(`Skipping missing drivers list for session_key=${session.session_key}`, error);
        return [];
      }
    })
  );
  const resultsBySession = new Map();
  const driversByNumber = new Map(currentDrivers.map((driver) => [driver.driver_number, driver]));

  raceSessions.forEach((session, index) => {
    resultsBySession.set(session.session_key, resultLists[index]);
    driverLists[index].forEach((driver) => {
      if (!driversByNumber.has(driver.driver_number)) {
        driversByNumber.set(driver.driver_number, driver);
      }
    });
  });

  return {
    archiveMeetings,
    archiveResults: summarizeArchiveResults(archiveMeetings.slice(0, 6), sessionsByMeeting, resultsBySession, driversByNumber),
    seasonStats
  };
}

async function loadSiteData() {
  if (!siteDataPromise) {
    siteDataPromise = (async () => {
      try {
        const [session] = await fetchJson('/sessions?session_key=latest');
        const meetingKey = session.meeting_key;

        const [
          [meeting],
          sessions,
          drivers,
          driverStandings,
          teamStandings,
          raceControl,
          weather,
          positions
        ] = await Promise.all([
          fetchJson(`/meetings?meeting_key=${meetingKey}`),
          fetchJson(`/sessions?meeting_key=${meetingKey}`),
          fetchJson(`/drivers?session_key=${session.session_key}`),
          fetchJson(`/championship_drivers?session_key=${session.session_key}`),
          fetchJson(`/championship_teams?session_key=${session.session_key}`),
          fetchJson(`/race_control?session_key=${session.session_key}`),
          fetchJson(`/weather?session_key=${session.session_key}`),
          fetchJson(`/position?session_key=${session.session_key}`)
        ]);

        const archiveData = await loadArchiveData(
          session.session_key,
          meetingKey,
          session.year,
          drivers
        );

        return {
          ...mergeLiveData(
            session,
            meeting,
            sessions,
            drivers,
            driverStandings,
            teamStandings,
            raceControl,
            weather,
            positions
          ),
          ...archiveData
        };
      } catch (error) {
        console.warn('Live OpenF1 fetch failed; using fallback dataset.', error);
        return FALLBACK_SITE_DATA;
      }
    })();
  }

  return siteDataPromise;
}

function renderStatus(el, source, refreshedAt) {
  if (!el) return;
  const prefix = source === 'live' ? 'Live OpenF1 data connected' : 'Showing bundled fallback data';
  el.textContent = `${prefix} • Updated ${formatLastUpdated(refreshedAt)}`;
}

function renderHeroImage(el, src, alt) {
  if (!el) return;
  el.src = src || 'https://images.unsplash.com/photo-1514302240736-b1fee5985889?auto=format&fit=crop&w=1200&q=80';
  el.alt = alt;
}

function renderTimeline(containerId, sessions, currentSessionName) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = sessions.map((item) => {
    const active = item.session_name === currentSessionName;
    return `
      <article class="timeline-item">
        <time>${escapeHtml(formatDateTime(item.date_start))}</time>
        <strong>${escapeHtml(item.session_name)}</strong>
        <p>${escapeHtml(item.session_type)}${active ? ' • Current focus' : ''}</p>
      </article>
    `;
  }).join('');
}

function renderRaceFeed(containerId, items) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = items.map((item) => `
    <article class="feed-item">
      <span class="feed-time">${escapeHtml(formatTime(item.date))}</span>
      <strong>${escapeHtml(item.category || 'Control')}</strong>
      <p class="feed-message">${escapeHtml(item.message || 'No message available')}</p>
      <p class="feed-subline">${escapeHtml(item.flag || item.scope || 'Track update')}${item.lap_number ? ` • Lap ${escapeHtml(item.lap_number)}` : ''}</p>
    </article>
  `).join('');
}

function renderTopDrivers(containerId, drivers) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = drivers.slice(0, 3).map((driver) => `
    <article class="driver-card">
      <div class="driver-card-hero">
        <img src="${escapeHtml(driver.headshot_url || DEFAULT_HEADSHOT)}" alt="${escapeHtml(driver.full_name)} headshot">
        <div>
          <span class="driver-rank">P${escapeHtml(driver.position_current)}</span>
          <h3>${escapeHtml(driver.full_name)}</h3>
          <p class="driver-meta">${escapeHtml(driver.team_name || 'Team unavailable')}</p>
        </div>
      </div>
      <div class="driver-card-body">
        <p class="card-stat">Points <strong>${escapeHtml(driver.points_current)}</strong></p>
        <p class="card-stat">Weekend move <strong class="${escapeHtml(deltaClass(driver.position_start - driver.position_current))}">${escapeHtml(formatDelta(driver.position_start - driver.position_current))}</strong></p>
      </div>
    </article>
  `).join('');
}

function renderRunningOrder(containerId, positions) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = positions.slice(0, 10).map((item) => `
    <article class="order-item">
      <div class="order-position">${escapeHtml(item.position)}</div>
      <img class="order-avatar" src="${escapeHtml(item.headshot_url || DEFAULT_HEADSHOT)}" alt="${escapeHtml(item.full_name)} headshot">
      <div>
        <strong>${escapeHtml(item.full_name || item.name_acronym || `Driver ${item.driver_number}`)}</strong>
        <p class="order-meta">${escapeHtml(item.team_name || 'Team unavailable')}</p>
      </div>
    </article>
  `).join('');
}

function renderDriversTable(drivers) {
  const tbody = qs('driversTableBody');
  if (!tbody) return;

  tbody.innerHTML = drivers.map((driver) => {
    const delta = driver.position_start - driver.position_current;
    return `
      <tr>
        <td>${escapeHtml(driver.position_current)}</td>
        <td>${escapeHtml(driver.full_name || `Driver ${driver.driver_number}`)}</td>
        <td>${escapeHtml(driver.team_name || '--')}</td>
        <td>${escapeHtml(driver.points_current)}</td>
        <td class="${escapeHtml(deltaClass(delta))}">${escapeHtml(formatDelta(delta))}</td>
      </tr>
    `;
  }).join('');
}

function renderTeamsTable(teams) {
  const tbody = qs('teamsTableBody');
  if (!tbody) return;

  tbody.innerHTML = teams.map((team) => {
    const delta = team.position_start - team.position_current;
    return `
      <tr>
        <td>${escapeHtml(team.position_current)}</td>
        <td>${escapeHtml(team.team_name)}</td>
        <td>${escapeHtml(team.points_current)}</td>
        <td class="${escapeHtml(deltaClass(delta))}">${escapeHtml(formatDelta(delta))}</td>
      </tr>
    `;
  }).join('');
}

function renderDriversGrid(drivers) {
  const grid = qs('driversGrid');
  if (!grid) return;

  grid.innerHTML = drivers.map((driver) => {
    const move = driver.position_start - driver.position_current;
    return `
      <article class="driver-tile">
        <div class="driver-tile-top">
          <img src="${escapeHtml(driver.headshot_url || DEFAULT_HEADSHOT)}" alt="${escapeHtml(driver.full_name)} headshot">
          <div>
            <h3>${escapeHtml(driver.full_name || `Driver ${driver.driver_number}`)}</h3>
            <p class="driver-meta">${escapeHtml(driver.team_name || '--')}</p>
          </div>
        </div>
        <div class="card-stats">
          <div class="card-stat">Championship Pos<strong>${escapeHtml(driver.position_current)}</strong></div>
          <div class="card-stat">Points<strong>${escapeHtml(driver.points_current)}</strong></div>
          <div class="card-stat">Weekend Delta<strong class="${escapeHtml(deltaClass(move))}">${escapeHtml(formatDelta(move))}</strong></div>
          <div class="card-stat">Driver No.<strong>${escapeHtml(driver.driver_number)}</strong></div>
        </div>
      </article>
    `;
  }).join('');
}

function renderDriverPhotoStrip(containerId, drivers) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = drivers.slice(0, 4).map((driver) => `
    <article class="photo-card">
      <img src="${escapeHtml(driver.headshot_url || DEFAULT_HEADSHOT)}" alt="${escapeHtml(driver.full_name)} portrait">
      <div class="photo-card-body" style="border-top: 4px solid ${escapeHtml(teamColor(driver.team_colour))}">
        <h3>${escapeHtml(driver.full_name)}</h3>
        <p class="driver-meta">${escapeHtml(driver.team_name || '--')} • #${escapeHtml(driver.driver_number)}</p>
      </div>
    </article>
  `).join('');
}

function renderTeamGallery(containerId, drivers) {
  const container = qs(containerId);
  if (!container) return;

  const grouped = new Map();
  drivers.forEach((driver) => {
    const team = driver.team_name || 'Unknown Team';
    if (!grouped.has(team)) {
      grouped.set(team, []);
    }
    grouped.get(team).push(driver);
  });

  const cards = [...grouped.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([teamName, teamDrivers]) => {
      const color = teamColor(teamDrivers[0]?.team_colour);
      return `
        <article class="team-gallery-card">
          <div class="team-gallery-header" style="border-top: 6px solid ${escapeHtml(color)}">
            <h3>${escapeHtml(teamName)}</h3>
            <p class="driver-meta">${escapeHtml(teamDrivers.length)} driver${teamDrivers.length > 1 ? 's' : ''} in current feed</p>
          </div>
          <div class="team-gallery-driver-list">
            ${teamDrivers.map((driver) => `
              <article class="team-gallery-driver">
                <img src="${escapeHtml(driver.headshot_url || DEFAULT_HEADSHOT)}" alt="${escapeHtml(driver.full_name)} portrait">
                <div class="team-gallery-driver-body">
                  <h4>${escapeHtml(driver.full_name)}</h4>
                  <p class="driver-meta">${escapeHtml(driver.name_acronym || '--')} • Car #${escapeHtml(driver.driver_number)}</p>
                </div>
              </article>
            `).join('')}
          </div>
        </article>
      `;
    });

  container.innerHTML = cards.join('');
}

function renderArchiveCards(containerId, items, renderer) {
  const container = qs(containerId);
  if (!container) return;
  container.innerHTML = items.map(renderer).join('');
}

function renderHistoricMeetings(containerId, meetings) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = meetings.map((meeting) => `
    <article class="timeline-item">
      <time>${escapeHtml(formatDateTime(meeting.date_start))}</time>
      <strong>${escapeHtml(meeting.meeting_name)}</strong>
      <p>${escapeHtml(meeting.location)}, ${escapeHtml(meeting.country_name)} • ${escapeHtml(meeting.year)}</p>
    </article>
  `).join('');
}

function buildPredictionModel(data) {
  const latestWeather = data.weather[data.weather.length - 1] || {};
  const weatherBias = (latestWeather.rainfall > 0 ? 8 : 0)
    + ((latestWeather.track_temperature || 0) > 30 ? 4 : 0)
    - ((latestWeather.wind_speed || 0) > 5 ? 2 : 0);

  const recentWinners = new Map();
  (data.archiveResults || []).forEach((result, index) => {
    const bonus = Math.max(0, 12 - index * 3);
    recentWinners.set(result.winner_name, (recentWinners.get(result.winner_name) || 0) + bonus);
  });

  const predictions = (data.driverStandings || [])
    .slice(0, 8)
    .map((driver, index) => {
      const standingScore = Math.max(0, 30 - index * 4);
      const momentumScore = Math.max(0, (driver.position_start - driver.position_current) * 5);
      const pointsScore = Number(driver.points_current || 0) * 0.35;
      const winnerScore = recentWinners.get(driver.full_name) || 0;
      const teamHeatBonus = ['McLaren', 'Ferrari', 'Mercedes', 'Red Bull Racing'].includes(driver.team_name) ? 5 : 0;
      const weatherScore = weatherBias + (driver.team_name === 'Mercedes' ? 3 : 0);
      const score = standingScore + momentumScore + pointsScore + winnerScore + teamHeatBonus + weatherScore;

      return {
        ...driver,
        prediction_score: Math.round(score),
        prediction_reason: [
          `standing ${standingScore.toFixed(0)}`,
          `momentum ${momentumScore.toFixed(0)}`,
          `recent form ${winnerScore.toFixed(0)}`,
          `weather ${weatherScore.toFixed(0)}`
        ].join(' • ')
      };
    })
    .sort((a, b) => b.prediction_score - a.prediction_score);

  const insights = [
    {
      title: 'Weather impact',
      body: latestWeather.rainfall > 0
        ? 'Rainfall is present, so the model gives extra weight to recent control and consistency.'
        : 'Dry conditions reduce chaos, so championship form carries more weight.'
    },
    {
      title: 'Track temperature',
      body: latestWeather.track_temperature
        ? `Track temperature is ${latestWeather.track_temperature.toFixed(1)}°C, which slightly favors stable front-runners.`
        : 'Track temperature is unavailable, so temperature weighting is neutral.'
    },
    {
      title: 'Recent form',
      body: 'Recent race winners and drivers gaining places this weekend receive a measurable bonus in the prediction index.'
    }
  ];

  return { predictions, insights };
}

function renderPredictions(containerId, predictions) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = predictions.slice(0, 3).map((driver, index) => `
    <article class="prediction-card">
      <h3>P${index + 1} Projection: ${escapeHtml(driver.full_name)}</h3>
      <p>${escapeHtml(driver.team_name || '--')} • Current championship position ${escapeHtml(driver.position_current)}</p>
      <p>${escapeHtml(driver.prediction_reason)}</p>
      <span class="prediction-score">Index ${escapeHtml(driver.prediction_score)}</span>
    </article>
  `).join('');
}

function renderInsights(containerId, insights) {
  const container = qs(containerId);
  if (!container) return;

  container.innerHTML = insights.map((item) => `
    <article class="insight-card">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body)}</p>
    </article>
  `).join('');
}

function renderOverview(data) {
  const predictionModel = buildPredictionModel(data);
  qs('heroMeeting').textContent = data.meeting.meeting_name;
  qs('heroSession').textContent = `${data.session.session_name} in focus`;
  qs('heroLocation').textContent = `${data.meeting.location}, ${data.meeting.country_name}`;
  qs('heroMeta').textContent = `${data.meeting.circuit_short_name} circuit • ${formatDateTime(data.session.date_start)} start • ${data.session.year}`;
  qs('statSessionType').textContent = data.session.session_type;
  qs('statStartTime').textContent = formatDateTime(data.session.date_start);
  qs('statCircuit').textContent = data.meeting.circuit_short_name;
  const latestWeather = data.weather[data.weather.length - 1];
  qs('statTrackTemp').textContent = latestWeather ? `${latestWeather.track_temperature.toFixed(1)}°C` : '--';
  renderHeroImage(qs('heroImage'), data.meeting.circuit_image || data.meeting.country_flag, `${data.meeting.meeting_name} circuit`);
  renderStatus(qs('liveStatus'), data.source, data.refreshedAt);
  renderTopDrivers('topDriverCards', data.driverStandings);
  renderDriverPhotoStrip('heroDriverStrip', data.driverStandings);
  renderTimeline('weekendSchedule', data.sessions, data.session.session_name);
  renderRaceFeed('headlineFeed', data.raceControl.slice(0, 6));
  renderArchiveCards('archiveMeetings', data.archiveMeetings || [], (meeting) => `
    <article class="archive-card">
      <h3>${escapeHtml(meeting.meeting_name)}</h3>
      <p>${escapeHtml(meeting.location)}, ${escapeHtml(meeting.country_name)}</p>
      <p>${escapeHtml(formatDateTime(meeting.date_start))} • ${escapeHtml(meeting.year)}</p>
    </article>
  `);
  renderArchiveCards('recentResults', data.archiveResults || [], (result) => `
    <article class="feed-item">
      <span class="feed-time">${escapeHtml(result.year)}</span>
      <strong>${escapeHtml(result.meeting_name)}</strong>
      <p class="feed-message">${escapeHtml(result.winner_name)} won the ${escapeHtml(result.session_name)}</p>
      <p class="feed-subline">${escapeHtml(result.team_name)} • ${escapeHtml(result.points)} pts</p>
    </article>
  `);
  renderPredictions('podiumPredictions', predictionModel.predictions);

  mountChart('teamPointsChart', {
    type: 'bar',
    data: {
      labels: data.teamStandings.slice(0, 8).map((team) => team.team_name),
      datasets: [{
        label: 'Points',
        data: data.teamStandings.slice(0, 8).map((team) => team.points_current),
        backgroundColor: ['#2ec7ff', '#ff5b2e', '#ffe066', '#7dffa1', '#8e8bff', '#f46efb', '#6ee7ff', '#ff9878']
      }]
    },
    options: chartOptions('x')
  });

  mountChart('weatherTrendChart', {
    type: 'line',
    data: {
      labels: data.weather.slice(-8).map((item) => formatTime(item.date)),
      datasets: [{
        label: 'Track temperature',
        data: data.weather.slice(-8).map((item) => item.track_temperature),
        borderColor: '#ff5b2e',
        backgroundColor: 'rgba(255, 91, 46, 0.15)',
        fill: true,
        tension: 0.35
      }]
    },
    options: chartOptions('y')
  });

  mountChart('predictionChart', {
    type: 'bar',
    data: {
      labels: predictionModel.predictions.slice(0, 5).map((driver) => driver.name_acronym || driver.full_name),
      datasets: [{
        label: 'Prediction index',
        data: predictionModel.predictions.slice(0, 5).map((driver) => driver.prediction_score),
        backgroundColor: predictionModel.predictions.slice(0, 5).map((driver) => teamColor(driver.team_colour))
      }]
    },
    options: chartOptions('x')
  });
}

function renderRacePage(data) {
  const predictionModel = buildPredictionModel(data);
  const latestWeather = data.weather[data.weather.length - 1];
  qs('raceMeeting').textContent = data.meeting.meeting_name;
  qs('raceSession').textContent = `${data.session.session_name} • ${data.session.session_type}`;
  qs('raceDate').textContent = `${formatDateTime(data.session.date_start)} start`;
  qs('raceSummary').textContent = `${data.meeting.location}, ${data.meeting.country_name} • ${data.currentPositions.length} cars in the latest captured order`;
  qs('weatherAirTemp').textContent = latestWeather ? `${latestWeather.air_temperature.toFixed(1)}°C` : '--';
  qs('weatherHumidity').textContent = latestWeather ? `${latestWeather.humidity.toFixed(0)}%` : '--';
  qs('weatherWind').textContent = latestWeather ? `${latestWeather.wind_speed.toFixed(1)} m/s` : '--';
  qs('weatherRainfall').textContent = latestWeather ? `${latestWeather.rainfall} mm` : '--';
  renderHeroImage(qs('raceCircuitImage'), data.meeting.circuit_image || data.meeting.country_flag, `${data.meeting.meeting_name} circuit`);
  renderStatus(qs('raceStatus'), data.source, data.refreshedAt);
  renderRunningOrder('runningOrder', data.currentPositions);
  renderTimeline('raceWeekendSchedule', data.sessions, data.session.session_name);
  renderRaceFeed('raceControlFeed', data.raceControl.slice(0, 12));
  renderArchiveCards('previousRaceResults', data.archiveResults || [], (result) => `
    <article class="archive-card">
      <h3>${escapeHtml(result.meeting_name)}</h3>
      <p>${escapeHtml(result.winner_name)} • ${escapeHtml(result.team_name)}</p>
      <p>${escapeHtml(result.year)} • ${escapeHtml(result.points)} pts</p>
    </article>
  `);
  renderHistoricMeetings('historicTimeline', data.archiveMeetings || []);
  renderPredictions('racePredictions', predictionModel.predictions);
  renderInsights('predictionInsights', predictionModel.insights);

  mountChart('raceWeatherChart', {
    type: 'line',
    data: {
      labels: data.weather.slice(-10).map((item) => formatTime(item.date)),
      datasets: [
        {
          label: 'Air temp',
          data: data.weather.slice(-10).map((item) => item.air_temperature),
          borderColor: '#2ec7ff',
          tension: 0.3
        },
        {
          label: 'Track temp',
          data: data.weather.slice(-10).map((item) => item.track_temperature),
          borderColor: '#ff5b2e',
          tension: 0.3
        }
      ]
    },
    options: chartOptions('y')
  });

  mountChart('positionChart', {
    type: 'bar',
    data: {
      labels: data.currentPositions.slice(0, 10).map((item) => item.name_acronym || item.full_name?.split(' ').slice(-1)[0] || item.driver_number),
      datasets: [{
        label: 'Race position',
        data: data.currentPositions.slice(0, 10).map((item) => 11 - item.position),
        backgroundColor: data.currentPositions.slice(0, 10).map((item) => teamColor(item.team_colour))
      }]
    },
    options: {
      ...chartOptions('x'),
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(context) {
              return `P${11 - context.raw}`;
            }
          }
        }
      }
    }
  });
}

function renderStandingsPage(data) {
  const predictionModel = buildPredictionModel(data);
  qs('standingsMeeting').textContent = data.meeting.meeting_name;
  qs('standingsSession').textContent = `${data.session.session_name} standings snapshot`;
  qs('standingsMeta').textContent = `${data.meeting.location}, ${data.meeting.country_name} • Updated from the current session feed`;
  renderHeroImage(qs('standingsHeroImage'), data.meeting.country_flag || data.meeting.circuit_image, `${data.meeting.country_name} flag`);
  renderStatus(qs('standingsStatus'), data.source, data.refreshedAt);
  renderDriversTable(data.driverStandings.slice(0, 12));
  renderTeamsTable(data.teamStandings.slice(0, 10));
  renderArchiveCards('seasonArchive', data.seasonStats || [], (season) => `
    <article class="archive-card">
      <h3>${escapeHtml(season.year)} Season</h3>
      <p>${escapeHtml(season.meetings)} meetings tracked</p>
    </article>
  `);
  renderInsights('standingsInsights', predictionModel.insights);

  mountChart('driverStandingsChart', {
    type: 'bar',
    data: {
      labels: data.driverStandings.slice(0, 8).map((driver) => driver.name_acronym || driver.full_name),
      datasets: [{
        label: 'Points',
        data: data.driverStandings.slice(0, 8).map((driver) => driver.points_current),
        backgroundColor: data.driverStandings.slice(0, 8).map((driver) => teamColor(driver.team_colour))
      }]
    },
    options: chartOptions('x')
  });

  mountChart('constructorStandingsChart', {
    type: 'bar',
    data: {
      labels: data.teamStandings.slice(0, 8).map((team) => team.team_name),
      datasets: [{
        label: 'Points',
        data: data.teamStandings.slice(0, 8).map((team) => team.points_current),
        backgroundColor: ['#2ec7ff', '#ff5b2e', '#ffe066', '#7dffa1', '#8e8bff', '#f46efb', '#6ee7ff', '#ff9878']
      }]
    },
    options: chartOptions('x')
  });

  mountChart('seasonMeetingsChart', {
    type: 'bar',
    data: {
      labels: (data.seasonStats || []).map((season) => season.year),
      datasets: [{
        label: 'Meetings',
        data: (data.seasonStats || []).map((season) => season.meetings),
        backgroundColor: ['#ff5b2e', '#2ec7ff', '#ffe066', '#7dffa1']
      }]
    },
    options: chartOptions('x')
  });

  mountChart('standingsPredictionChart', {
    type: 'bar',
    data: {
      labels: predictionModel.predictions.slice(0, 5).map((driver) => driver.name_acronym || driver.full_name),
      datasets: [{
        label: 'Projected podium index',
        data: predictionModel.predictions.slice(0, 5).map((driver) => driver.prediction_score),
        backgroundColor: predictionModel.predictions.slice(0, 5).map((driver) => teamColor(driver.team_colour))
      }]
    },
    options: chartOptions('x')
  });
}

function renderDriversPage(data) {
  qs('driversMeeting').textContent = data.meeting.meeting_name;
  qs('driversSession').textContent = `${data.session.session_name} driver field`;
  qs('driversMeta').textContent = `${data.driverStandings.length} championship entries merged with current session headshots`;
  renderHeroImage(qs('driversHeroImage'), data.meeting.circuit_image || data.meeting.country_flag, `${data.meeting.meeting_name} artwork`);
  renderStatus(qs('driversStatus'), data.source, data.refreshedAt);
  renderTeamGallery('teamGallery', data.driverStandings);
  renderDriversGrid(data.driverStandings.slice(0, 12));
  renderArchiveCards('driverArchive', data.archiveResults || [], (result) => `
    <article class="archive-card">
      <h3>${escapeHtml(result.meeting_name)}</h3>
      <p>Winner: ${escapeHtml(result.winner_name)}</p>
      <p>${escapeHtml(result.team_name)} • ${escapeHtml(result.year)}</p>
    </article>
  `);
  renderHistoricMeetings('driverHistoricTimeline', data.archiveMeetings || []);

  mountChart('driverPointsChart', {
    type: 'bar',
    data: {
      labels: data.driverStandings.slice(0, 10).map((driver) => driver.name_acronym || driver.full_name),
      datasets: [{
        label: 'Points',
        data: data.driverStandings.slice(0, 10).map((driver) => driver.points_current),
        backgroundColor: data.driverStandings.slice(0, 10).map((driver) => teamColor(driver.team_colour))
      }]
    },
    options: chartOptions('x')
  });

  mountChart('gainersChart', {
    type: 'bar',
    data: {
      labels: data.driverStandings.slice(0, 10).map((driver) => driver.name_acronym || driver.full_name),
      datasets: [{
        label: 'Places gained',
        data: data.driverStandings.slice(0, 10).map((driver) => driver.position_start - driver.position_current),
        backgroundColor: data.driverStandings.slice(0, 10).map((driver) => {
          const delta = driver.position_start - driver.position_current;
          if (delta > 0) return '#7dffa1';
          if (delta < 0) return '#ff7f7f';
          return '#92a5c6';
        })
      }]
    },
    options: chartOptions('x')
  });
}

function chartOptions(indexAxis) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis,
    plugins: {
      legend: {
        labels: {
          color: '#edf3ff'
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#92a5c6' },
        grid: { color: 'rgba(255,255,255,0.08)' }
      },
      y: {
        ticks: { color: '#92a5c6' },
        grid: { color: 'rgba(255,255,255,0.08)' }
      }
    }
  };
}

function renderPage(data) {
  const page = document.body.dataset.page;
  destroyCharts();

  if (page === 'overview') {
    renderOverview(data);
    return;
  }

  if (page === 'race') {
    renderRacePage(data);
    return;
  }

  if (page === 'standings') {
    renderStandingsPage(data);
    return;
  }

  if (page === 'drivers') {
    renderDriversPage(data);
  }
}

function prepareRenderedData(data, imageManifest) {
  return {
    ...applyLocalImagePaths(data, imageManifest),
    refreshedAt: new Date().toISOString()
  };
}

async function refreshLiveData() {
  siteDataPromise = null;
  imageManifestPromise = null;
  const [data, imageManifest] = await Promise.all([
    loadSiteData(),
    loadImageManifest()
  ]);
  renderPage(prepareRenderedData(data, imageManifest));
}

function startLiveRefresh() {
  if (liveRefreshTimer) {
    window.clearInterval(liveRefreshTimer);
  }

  if (document.body.dataset.page !== 'overview' &&
      document.body.dataset.page !== 'race' &&
      document.body.dataset.page !== 'standings' &&
      document.body.dataset.page !== 'drivers') {
    return;
  }

  liveRefreshTimer = window.setInterval(() => {
    refreshLiveData().catch((error) => {
      console.error('Scheduled OpenF1 refresh failed:', error);
    });
  }, LIVE_REFRESH_INTERVAL_MS);
}

window.addEventListener('DOMContentLoaded', async () => {
  const [data, imageManifest] = await Promise.all([
    loadSiteData(),
    loadImageManifest()
  ]);
  renderPage(prepareRenderedData(data, imageManifest));
  startLiveRefresh();
});
