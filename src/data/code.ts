// ── Source excerpts ("View as Dart") ────────────────────────────────────────
// Short excerpts from the apps' real Flutter source, shown in the Projects
// details panel under the "Code" tab. Only projects listed here get the tab.
// Excerpts are trimmed for length (marked with `// …`), never rewritten.
// Keep secrets out: no URLs, keys, tokens or client data.
// Note: these are plain template strings — escape any Dart `${…}` as `\${…}`.

export type CodeFile = {
  /** Tab label, e.g. 'record_cubit.dart'. */
  name: string
  /** Path shown above the code, relative to the app root. */
  path: string
  /** 'dart' is syntax-highlighted; 'tree' is a folder listing. */
  kind: 'dart' | 'tree'
  code: string
}

export type ProjectCode = {
  /** One line on what the excerpts show (English / Arabic). */
  note: string
  noteAr: string
  files: CodeFile[]
}

export const projectCode: Record<string, ProjectCode> = {
  tohfiti: {
    note: 'Feature-first Clean Architecture: the recording screen’s Cubit and its bloc_test suite. One of 94 test files in the app.',
    noteAr: 'معمارية Clean Architecture مقسّمة حسب الميزة: Cubit شاشة التسجيل واختباراته بـ bloc_test. واحد من 94 ملف اختبار في التطبيق.',
    files: [
      {
        name: 'record/',
        path: 'lib/features/record/  ·  test/features/record/',
        kind: 'tree',
        code: `lib/features/record/
├── data/
│   ├── datasources/record_local_data_source.dart
│   └── repositories/record_repository_impl.dart
├── domain/
│   ├── entities/recitation_target.dart
│   ├── entities/recording_status.dart
│   ├── repositories/record_repository.dart
│   └── usecases/get_recitation_target.dart
└── presentation/
    ├── cubit/record_cubit.dart
    ├── cubit/record_state.dart
    ├── view/record_page.dart
    └── widgets/  (5 widgets)

test/features/record/
├── data/repositories/record_repository_impl_test.dart
├── domain/usecases/get_recitation_target_test.dart
└── presentation/cubit/
    ├── record_cubit_test.dart
    └── record_state_test.dart`,
      },
      {
        name: 'record_cubit.dart',
        path: 'lib/features/record/presentation/cubit/record_cubit.dart',
        kind: 'dart',
        code: `import 'dart:async';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/recording_status.dart';
import '../../domain/usecases/get_recitation_target.dart';
import 'record_state.dart';

class RecordCubit extends Cubit<RecordState> {
  RecordCubit(GetRecitationTarget getRecitationTarget) : super(RecordState(target: getRecitationTarget()));

  Timer? _ticker;

  /// idle -> recording (starts the elapsed-time ticker); recording ->
  /// recorded (stops it). No-op once recorded — use [reset] to go again.
  void toggleRecording() {
    switch (state.status) {
      case RecordingStatus.idle:
        emit(state.copyWith(status: RecordingStatus.recording, elapsedSeconds: 0));
        _ticker = Timer.periodic(const Duration(seconds: 1), (_) {
          emit(state.copyWith(elapsedSeconds: state.elapsedSeconds + 1));
        });
      case RecordingStatus.recording:
        _ticker?.cancel();
        emit(state.copyWith(status: RecordingStatus.recorded));
      case RecordingStatus.recorded:
        break;
    }
  }

  void reset() {
    _ticker?.cancel();
    emit(state.copyWith(status: RecordingStatus.idle, elapsedSeconds: 0));
  }

  @override
  Future<void> close() {
    _ticker?.cancel();
    return super.close();
  }
}`,
      },
      {
        name: 'record_cubit_test.dart',
        path: 'test/features/record/presentation/cubit/record_cubit_test.dart',
        kind: 'dart',
        code: `class MockGetRecitationTarget extends Mock implements GetRecitationTarget {}

void main() {
  group('RecordCubit', () {
    late MockGetRecitationTarget mockGetRecitationTarget;

    const target = RecitationTarget(
      ruleLabel: 'باب الإظهار · النصّ المطلوب',
      promptPrefix: 'وَمَنْ ',
      highlightedLetters: 'يَعْ',
      promptSuffix: 'مَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ',
      ruleHint: 'النون الساكنة قبل العين ← إظهار',
    );

    setUp(() {
      mockGetRecitationTarget = MockGetRecitationTarget();
      when(() => mockGetRecitationTarget()).thenReturn(target);
    });

    RecordCubit buildCubit() => RecordCubit(mockGetRecitationTarget);

    blocTest<RecordCubit, RecordState>(
      'should transition to recorded and not emit again when toggleRecording is called a third time (already recorded)',
      build: buildCubit,
      act: (cubit) {
        cubit
          ..toggleRecording() // idle -> recording
          ..toggleRecording() // recording -> recorded
          ..toggleRecording(); // recorded -> no-op
      },
      expect: () => [
        const RecordState(target: target, status: RecordingStatus.recording, elapsedSeconds: 0),
        const RecordState(target: target, status: RecordingStatus.recorded, elapsedSeconds: 0),
      ],
    );

    test(
      'should increment elapsedSeconds once per second while recording via the periodic ticker',
      () {
        fakeAsync((async) {
          final cubit = buildCubit();
          addTearDown(cubit.close);

          cubit.toggleRecording(); // idle -> recording, starts ticker
          expect(cubit.state.elapsedSeconds, 0);

          async.elapse(const Duration(seconds: 1));
          expect(cubit.state.elapsedSeconds, 1);

          async.elapse(const Duration(seconds: 2));
          expect(cubit.state.elapsedSeconds, 3);
        });
      },
    );
    // … 7 more cases: initial state, reset paths, ticker stops on record/reset
  });
}`,
      },
    ],
  },

  'quarak-qr': {
    note: 'Freezed union states, a repository-backed Cubit, and bloc_test against a fake repository. 11 test files cover cubits, use cases and entities.',
    noteAr: 'حالات Freezed، و Cubit يعتمد على Repository، واختبارات bloc_test على Repository وهمي. 11 ملف اختبار تغطي الـ Cubits وحالات الاستخدام والكيانات.',
    files: [
      {
        name: 'history_state.dart',
        path: 'lib/features/history/presentation/bloc/history_state.dart',
        kind: 'dart',
        code: `import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:qrapp/features/history/domain/entities/qr_history_item_entity.dart';

part 'history_state.freezed.dart';

@freezed
class HistoryState with _$HistoryState {
  const factory HistoryState.initial() = _Initial;
  const factory HistoryState.loading() = _Loading;
  const factory HistoryState.loaded({
    required List<QRHistoryItemEntity> items,
    required Map<String, int> statistics,
    required QRType? filter,
    required String searchQuery,
  }) = _Loaded;
  const factory HistoryState.error(String message) = _Error;
}`,
      },
      {
        name: 'history_cubit.dart',
        path: 'lib/features/history/presentation/bloc/history_cubit.dart',
        kind: 'dart',
        code: `class HistoryCubit extends Cubit<HistoryState> {
  final HistoryRepository repository;

  HistoryCubit(this.repository) : super(const HistoryState.initial());

  Future<void> loadHistory() async {
    emit(const HistoryState.loading());
    try {
      final items = await repository.getAllHistory();
      final stats = await repository.getStatistics();
      emit(
        HistoryState.loaded(
          items: items,
          statistics: stats,
          filter: null,
          searchQuery: '',
        ),
      );
    } catch (e) {
      emit(HistoryState.error(e.toString()));
    }
  }

  Future<void> searchHistory(String query) async {
    state.maybeWhen(
      loaded: (items, stats, filter, searchQuery) async {
        emit(const HistoryState.loading());
        try {
          final newItems = query.isEmpty
              ? await repository.getAllHistory()
              : await repository.searchHistory(query);
          emit(
            HistoryState.loaded(
              items: newItems,
              statistics: stats,
              filter: filter,
              searchQuery: query,
            ),
          );
        } catch (e) {
          emit(HistoryState.error(e.toString()));
        }
      },
      orElse: () {},
    );
  }

  // … filterByType, addHistoryItem, deleteItem, clearAll
}`,
      },
      {
        name: 'history_cubit_test.dart',
        path: 'test/unit/cubits/history_cubit_test.dart',
        kind: 'dart',
        code: `void main() {
  group('HistoryCubit', () {
    late FakeHistoryRepository fakeRepo;

    setUp(() => fakeRepo = FakeHistoryRepository());

    blocTest<HistoryCubit, HistoryState>(
      'loadHistory emits [loading, error] when repository throws',
      build: () => HistoryCubit(ThrowingHistoryRepository()),
      act: (c) => c.loadHistory(),
      verify: (c) {
        final isError = c.state.maybeWhen(
          error: (_) => true,
          orElse: () => false,
        );
        expect(isError, true);
      },
    );

    blocTest<HistoryCubit, HistoryState>(
      'addHistoryItem adds scanned item and reflects in statistics',
      build: () => HistoryCubit(fakeRepo),
      act: (c) async {
        await c.loadHistory();
        await c.addHistoryItem(QRHistoryItemEntity(
          content: 'https://flutter.dev',
          type: QRType.scanned,
          timestamp: DateTime(2024, 1, 1),
        ));
      },
      verify: (c) {
        c.state.maybeWhen(
          loaded: (items, stats, filter, query) {
            expect(items.length, 1);
            expect(items.first.content, 'https://flutter.dev');
            expect(items.first.type, QRType.scanned);
            expect(stats['scanned'], 1);
            expect(stats['generated'], 0);
            expect(stats['total'], 1);
          },
          orElse: () => fail('Expected loaded state'),
        );
      },
    );
    // …
  });
}`,
      },
    ],
  },
}
